"use client";

import { useEffect, useRef, useState } from "react";
import ScanProductAdmin from "./ScanProductAdmin";
import ScanInvoiceModal from "./ScanInvoiceModal";
import SuccessPopUpModal from "./SuccessPopUpModal";
import ErrorPopUpModal from "./ErrorPopUpModal";
import {
    useReturns,
    RETURN_REASON_LABELS,
    ReturnReason,
} from "@/app/hooks/useReturns";
import { RETURN_STATUS_LABELS } from "@/app/lib/returnFlowConfig";
import ReturnFlowStepper from "./ReturnFlowStepper";
import ReturnPhotoLightbox from "./ReturnPhotoLightbox";
import { IoCameraOutline, IoChevronDown, IoImageOutline } from "react-icons/io5";
import type { ReturnRequest } from "@/app/hooks/useReturns";

export default function ReturnReportForm() {
    const { createReturn, uploadPhoto, fetchReturns, returns, loading } = useReturns();
    const [labelId, setLabelId] = useState("");
    const [reason, setReason] = useState<ReturnReason>("DAMAGED");
    const [description, setDescription] = useState("");
    const [photoUrl, setPhotoUrl] = useState<string | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [openScanner, setOpenScanner] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [expandedReturnId, setExpandedReturnId] = useState<string | null>(
        null
    );
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchReturns();
    }, [fetchReturns]);

    const handlePhotoSelect = async (file: File | null) => {
        if (!file) return;
        try {
            setPhotoPreview(URL.createObjectURL(file));
            const path = await uploadPhoto(file);
            setPhotoUrl(path);
        } catch (err: any) {
            setErrorMessage(err.response?.data?.message || "Gagal upload foto");
            setShowError(true);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!labelId.trim()) {
            setErrorMessage("Masukkan atau scan kode label terlebih dahulu");
            setShowError(true);
            return;
        }

        try {
            setSubmitting(true);
            await createReturn({
                labelId: labelId.trim(),
                reason,
                description: description.trim() || undefined,
                photoUrl: photoUrl ?? undefined,
            });
            setLabelId("");
            setDescription("");
            setPhotoUrl(null);
            setPhotoPreview(null);
            setReason("DAMAGED");
            await fetchReturns();
            setShowSuccess(true);
        } catch (err: any) {
            setErrorMessage(
                err.response?.data?.message || "Gagal membuat laporan return"
            );
            setShowError(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-3xl space-y-6">
            <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md backdrop-blur-sm sm:p-8">
                <h2 className="text-xl font-semibold text-slate-900">
                    Lapor Return Barang
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                    Laporkan barang rusak, expired, atau salah produk. QR Code
                    label tetap valid untuk audit trail.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Kode Label
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={labelId}
                                onChange={(e) => setLabelId(e.target.value)}
                                placeholder="Scan QR atau masukkan kode label"
                                className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <button
                                type="button"
                                onClick={() => setOpenScanner(true)}
                                className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
                            >
                                Scan QR
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Alasan Return
                        </label>
                        <select
                            value={reason}
                            onChange={(e) =>
                                setReason(e.target.value as ReturnReason)
                            }
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                            {Object.entries(RETURN_REASON_LABELS).map(
                                ([key, label]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                )
                            )}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Deskripsi (opsional)
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            placeholder="Jelaskan kondisi barang..."
                            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Foto Bukti
                        </label>
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => cameraInputRef.current?.click()}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                <IoCameraOutline className="h-5 w-5" />
                                Kamera
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                <IoImageOutline className="h-5 w-5" />
                                Pilih File
                            </button>
                        </div>
                        <input
                            ref={cameraInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) =>
                                handlePhotoSelect(e.target.files?.[0] ?? null)
                            }
                        />
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                                handlePhotoSelect(e.target.files?.[0] ?? null)
                            }
                        />
                        {photoPreview && (
                            <div className="mt-3">
                                <ReturnPhotoLightbox
                                    src={photoPreview}
                                    alt="Preview foto return"
                                    detail={{
                                        labelId: labelId.trim() || undefined,
                                        reasonLabel:
                                            RETURN_REASON_LABELS[reason],
                                        description,
                                        statusLabel: "Preview laporan",
                                    }}
                                />
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={submitting || loading}
                        className="w-full rounded-lg bg-blue-900 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
                    >
                        {submitting ? "Mengirim..." : "Submit Laporan Return"}
                    </button>
                </form>
            </div>

            <ScanInvoiceModal
                isOpen={openScanner}
                onClose={() => setOpenScanner(false)}
            >
                <ScanProductAdmin
                    onProductCode={(code) => {
                        setLabelId(code);
                        setOpenScanner(false);
                    }}
                />
            </ScanInvoiceModal>

            <SuccessPopUpModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                message="Return request berhasil dibuat. Menunggu review Agent."
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                message={errorMessage}
            />

            {returns.length > 0 && (
                <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md backdrop-blur-sm">
                    <h3 className="text-lg font-semibold text-slate-900">
                        Riwayat & Status Return
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                        Klik item untuk melihat detail alur return.
                    </p>
                    <ul className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200">
                        {returns.map((item) => (
                            <RetailReturnHistoryItem
                                key={item.id}
                                item={item}
                                isExpanded={expandedReturnId === item.id}
                                onToggle={() =>
                                    setExpandedReturnId((prev) =>
                                        prev === item.id ? null : item.id
                                    )
                                }
                            />
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

function RetailReturnHistoryItem({
    item,
    isExpanded,
    onToggle,
}: {
    item: ReturnRequest;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    return (
        <li className="bg-white">
            <button
                type="button"
                onClick={onToggle}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50"
                aria-expanded={isExpanded}
            >
                <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                        isExpanded
                            ? "rotate-180 bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-600"
                    }`}
                >
                    <IoChevronDown className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                        {item.productName ?? item.labelId}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                        {item.labelId}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                        {RETURN_REASON_LABELS[item.reason]} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString("id-ID")}
                    </p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {RETURN_STATUS_LABELS[item.status]}
                </span>
            </button>

            {isExpanded && (
                <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-4">
                    <ReturnFlowStepper status={item.status} />
                    {item.description && (
                        <p className="mt-3 text-sm text-slate-600">
                            <span className="font-medium">Deskripsi:</span>{" "}
                            {item.description}
                        </p>
                    )}
                    {item.status === "COMPLETED" && item.replacementLabelId && (
                        <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                            <span className="font-medium">Label pengganti:</span>{" "}
                            <span className="font-mono">
                                {item.replacementLabelId}
                            </span>
                            {item.replacementInvoiceId && (
                                <span className="block text-xs text-emerald-700/90 mt-1">
                                    Invoice: {item.replacementInvoiceId}
                                </span>
                            )}
                        </p>
                    )}
                    {item.photoUrl && (
                        <div className="mt-3">
                            <ReturnPhotoLightbox
                                photoUrl={item.photoUrl}
                                detail={{
                                    labelId: item.labelId,
                                    productName: item.productName,
                                    reasonLabel: RETURN_REASON_LABELS[item.reason],
                                    description: item.description,
                                    statusLabel: RETURN_STATUS_LABELS[item.status],
                                    createdAt: item.createdAt,
                                }}
                            />
                        </div>
                    )}
                </div>
            )}
        </li>
    );
}
