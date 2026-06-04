"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { IoQrCodeOutline } from "react-icons/io5";
import {
    CreateQcChecklistDto,
    QC_RESULT_LABELS,
    QcPendingInvoice,
    QcResult,
    useQcChecklist,
} from "@/app/hooks/useQcChecklist";
import { useInvoice } from "@/app/hooks/useInvoices";
import BatchPdfDownloads, {
    normalizeInvoiceLabelIds,
} from "./BatchPdfDownloads";
import SuccessModal from "./SuccessPopUpModal";
import ErrorPopUpModal from "./ErrorPopUpModal";

type Props = {
    invoiceId: string;
    pendingInfo?: QcPendingInvoice | null;
};

function parseDateOnly(value: string): Date {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function extractApiError(err: unknown, fallback: string): string {
    if (!axios.isAxiosError(err)) return fallback;
    const message = err.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string") return message;
    return fallback;
}

export default function QcChecklistForm({ invoiceId, pendingInfo }: Props) {
    const router = useRouter();
    const { fetchByInvoice, submitQc, current, loading } = useQcChecklist();
    const { fetchInvoiceById, invoice } = useInvoice();
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [showDownloadPopup, setShowDownloadPopup] = useState(false);
    const [downloadInvoice, setDownloadInvoice] = useState<{
        id: string;
        labelIds: string[];
    } | null>(null);

    const [form, setForm] = useState({
        productName: "",
        batchNumber: "",
        productionDate: "",
        expiredDate: "",
        weightOk: false,
        sealOk: false,
        labelOk: false,
        result: "PASSED" as QcResult,
        notes: "",
    });

    const allChecksOk = form.weightOk && form.sealOk && form.labelOk;

    const effectiveResult: QcResult = useMemo(() => {
        if (form.result === "FAILED") return "FAILED";
        return allChecksOk ? "PASSED" : "FAILED";
    }, [form.result, allChecksOk]);

    useEffect(() => {
        fetchByInvoice(invoiceId);
    }, [invoiceId, fetchByInvoice]);

    useEffect(() => {
        if (current?.result === "PASSED") {
            fetchInvoiceById(invoiceId);
        }
    }, [current?.result, invoiceId, fetchInvoiceById]);

    useEffect(() => {
        const source = current ?? pendingInfo?.existingQc;
        const productName =
            source?.productName ??
            pendingInfo?.productName ??
            "";
        const batchNumber =
            source?.batchNumber ??
            pendingInfo?.suggestedBatchNumber ??
            "";

        setForm({
            productName,
            batchNumber,
            productionDate: source?.productionDate
                ? source.productionDate.slice(0, 10)
                : "",
            expiredDate: source?.expiredDate
                ? source.expiredDate.slice(0, 10)
                : "",
            weightOk: source?.weightOk ?? false,
            sealOk: source?.sealOk ?? false,
            labelOk: source?.labelOk ?? false,
            result: source?.result ?? "PASSED",
            notes: source?.notes ?? "",
        });
    }, [current, pendingInfo]);

    const isPassed = current?.result === "PASSED";
    const isFailed = current?.result === "FAILED";
    const isFinalized = isPassed || isFailed;

    const invoiceLabelIds = useMemo(
        () => normalizeInvoiceLabelIds(invoice?.labelIds),
        [invoice?.labelIds]
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isFinalized) return;

        if (!form.productName.trim() || !form.batchNumber.trim()) {
            setErrorMessage("Nama produk dan nomor batch wajib diisi.");
            setShowError(true);
            return;
        }
        if (!form.productionDate || !form.expiredDate) {
            setErrorMessage("Tanggal produksi dan expired wajib diisi.");
            setShowError(true);
            return;
        }
        if (
            parseDateOnly(form.expiredDate) < parseDateOnly(form.productionDate)
        ) {
            setErrorMessage(
                "Tanggal expired tidak boleh sebelum tanggal produksi."
            );
            setShowError(true);
            return;
        }
        if (form.result === "PASSED" && !allChecksOk) {
            setErrorMessage(
                "Untuk Lolos QC, semua checklist (berat, segel, label) harus dicentang."
            );
            setShowError(true);
            return;
        }

        const dto: CreateQcChecklistDto = {
            invoiceId,
            productName: form.productName.trim(),
            batchNumber: form.batchNumber.trim(),
            productionDate: form.productionDate,
            expiredDate: form.expiredDate,
            weightOk: form.weightOk,
            sealOk: form.sealOk,
            labelOk: form.labelOk,
            result: effectiveResult,
            notes: form.notes.trim() || undefined,
        };

        try {
            setSubmitting(true);
            const res = await submitQc(dto);
            if (res.result === "PASSED" && res.labelIds?.length) {
                setDownloadInvoice({
                    id: invoiceId,
                    labelIds: res.labelIds,
                });
                setShowDownloadPopup(true);
            } else {
                setShowSuccess(true);
                setTimeout(() => {
                    router.push("/dashboard/qc-checklist?tab=history");
                }, 1800);
            }
        } catch (err: unknown) {
            setErrorMessage(
                extractApiError(err, "Gagal menyimpan QC Checklist")
            );
            setShowError(true);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading && !form.productName && !pendingInfo) {
        return (
            <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                Memuat data invoice...
            </div>
        );
    }

    return (
        <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900">QC Checklist Pabrik</h2>
                <p className="mt-1 text-sm text-slate-600">
                    Isi pemeriksaan kualitas sebelum barang dapat dikirim ke distributor.
                </p>
                <p className="mt-2 font-mono text-xs text-slate-500">{invoiceId}</p>
                {pendingInfo && (
                    <p className="mt-1 text-sm text-slate-600">
                        {pendingInfo.labelCount} label · Status {pendingInfo.status}
                    </p>
                )}
            </div>

            {isPassed && (
                <div className="mb-6 space-y-3">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                        Invoice ini sudah <strong>lolos QC</strong>. Unduh dokumen
                        invoice resmi dan PDF stiker label QR di bawah.
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Unduh dokumen batch
                        </p>
                        <BatchPdfDownloads
                            invoiceId={invoiceId}
                            labelIds={invoiceLabelIds}
                            layout="stack"
                        />
                    </div>
                </div>
            )}

            {isFailed && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-950">
                    Invoice ini <strong>tidak lolos QC</strong> dan tidak dapat
                    diperiksa ulang. Generate label/invoice baru untuk batch
                    berikutnya melalui{" "}
                    <Link
                        href="/dashboard/print-label"
                        className="font-semibold underline"
                    >
                        Print Label Barang
                    </Link>
                    .
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <FormField label="Nama produk">
                    <input
                        className={inputClass}
                        value={form.productName}
                        onChange={(e) =>
                            setForm((f) => ({ ...f, productName: e.target.value }))
                        }
                        disabled={isFinalized}
                        required
                    />
                </FormField>

                <FormField label="Nomor batch">
                    <input
                        className={inputClass}
                        value={form.batchNumber}
                        onChange={(e) =>
                            setForm((f) => ({ ...f, batchNumber: e.target.value }))
                        }
                        disabled={isFinalized}
                        required
                    />
                </FormField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Tanggal produksi">
                        <input
                            type="date"
                            className={inputClass}
                            value={form.productionDate}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    productionDate: e.target.value,
                                }))
                            }
                            disabled={isFinalized}
                            required
                        />
                    </FormField>
                    <FormField label="Tanggal expired">
                        <input
                            type="date"
                            className={inputClass}
                            value={form.expiredDate}
                            min={form.productionDate || undefined}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    expiredDate: e.target.value,
                                }))
                            }
                            disabled={isFinalized}
                            required
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            Boleh sama dengan tanggal produksi; untuk lolos QC
                            biasanya expired setelah produksi.
                        </p>
                    </FormField>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-800">
                        Checklist kondisi
                    </p>
                    <div className="space-y-3">
                        <CheckRow
                            label="Berat sesuai?"
                            checked={form.weightOk}
                            onChange={(v) => setForm((f) => ({ ...f, weightOk: v }))}
                            disabled={isFinalized}
                        />
                        <CheckRow
                            label="Segel aman?"
                            checked={form.sealOk}
                            onChange={(v) => setForm((f) => ({ ...f, sealOk: v }))}
                            disabled={isFinalized}
                        />
                        <CheckRow
                            label="Label benar?"
                            checked={form.labelOk}
                            onChange={(v) => setForm((f) => ({ ...f, labelOk: v }))}
                            disabled={isFinalized}
                        />
                    </div>
                </div>

                <FormField label="Status akhir QC">
                    <div className="flex flex-wrap gap-3">
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm">
                            <input
                                type="radio"
                                name="qcResult"
                                checked={form.result === "PASSED"}
                                onChange={() =>
                                    setForm((f) => ({ ...f, result: "PASSED" }))
                                }
                                disabled={isFinalized}
                            />
                            Lolos QC
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm">
                            <input
                                type="radio"
                                name="qcResult"
                                checked={form.result === "FAILED"}
                                onChange={() =>
                                    setForm((f) => ({ ...f, result: "FAILED" }))
                                }
                                disabled={isFinalized}
                            />
                            Tidak lolos QC
                        </label>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                        Hasil sistem:{" "}
                        <span
                            className={
                                effectiveResult === "PASSED"
                                    ? "font-semibold text-emerald-700"
                                    : "font-semibold text-red-700"
                            }
                        >
                            {QC_RESULT_LABELS[effectiveResult]}
                        </span>
                        {form.result === "PASSED" && !allChecksOk && (
                            <> — centang semua checklist untuk lolos</>
                        )}
                    </p>
                </FormField>

                <FormField label="Catatan (opsional)">
                    <textarea
                        className={`${inputClass} min-h-[88px] rounded-2xl`}
                        value={form.notes}
                        onChange={(e) =>
                            setForm((f) => ({ ...f, notes: e.target.value }))
                        }
                        disabled={isFinalized}
                        placeholder="Catatan tambahan pemeriksaan..."
                    />
                </FormField>

                {!isFinalized && (
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-blue-900 py-4 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
                    >
                        {submitting ? "Menyimpan..." : "Simpan QC Checklist"}
                    </button>
                )}
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => {
                    setShowSuccess(false);
                    router.push("/dashboard/qc-checklist?tab=history");
                }}
                title="QC Tersimpan"
                message="QC dicatat tidak lolos. Daftarkan batch baru di Print Label untuk percobaan berikutnya."
            />

            {showDownloadPopup && downloadInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-center">
                        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                            <IoQrCodeOutline className="h-7 w-7" />
                        </span>
                        <h2 className="text-xl font-bold text-slate-900">
                            Batch lolos QC
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            <strong>{downloadInvoice.labelIds.length} stiker QR</strong>{" "}
                            siap dicetak. Pilih jenis PDF yang ingin diunduh.
                        </p>
                        <div className="mt-6 text-left">
                            <BatchPdfDownloads
                                invoiceId={downloadInvoice.id}
                                labelIds={downloadInvoice.labelIds}
                                layout="stack"
                            />
                        </div>
                        <button
                            type="button"
                            className="mt-4 w-full rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            onClick={() => {
                                setShowDownloadPopup(false);
                                router.push("/dashboard/qc-checklist?tab=history");
                            }}
                        >
                            Nanti saja
                        </button>
                    </div>
                </div>
            )}
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal menyimpan QC"
                message={errorMessage}
            />
        </div>
    );
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-slate-100";

function FormField({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-1 block text-sm font-semibold text-blue-900">
                {label}
            </label>
            {children}
        </div>
    );
}

function CheckRow({
    label,
    checked,
    onChange,
    disabled,
}: {
    label: string;
    checked: boolean;
    onChange: (v: boolean) => void;
    disabled?: boolean;
}) {
    return (
        <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-800">
            <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-blue-500"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
                disabled={disabled}
            />
            {label}
        </label>
    );
}
