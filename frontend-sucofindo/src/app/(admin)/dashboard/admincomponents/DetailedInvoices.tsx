'use client'

import { useState, useEffect, type Dispatch, type SetStateAction } from "react";
import Image from "next/image";
import {
    IoCheckmarkCircleOutline,
    IoCubeOutline,
    IoQrCodeOutline,
} from "react-icons/io5";
import ScanInvoiceModal from "./ScanInvoiceModal";
import ScanProductAdmin from "./ScanProductAdmin";
import InvoiceActionModal from "./InvoiceActionModal";
import { useInvoice } from "@/app/hooks/useInvoices";
import { useProduct } from "@/app/hooks/useProduct";
import { useLabels } from "@/app/hooks/useLabels";
import { getImageUrl } from "@/app/lib/path";
import SuccessModal from "./SuccessPopUpModal";
import { useRouter } from "next/navigation";
import { useCompany } from "@/app/hooks/useCompany";
import DropdownOneSelect from "../(superadmin)/superadmincomponents/DropdownOneSelect";
import ErrorPopUpModal from "./ErrorPopUpModal";
import BatchPdfDownloads, {
    normalizeInvoiceLabelIds,
} from "./BatchPdfDownloads";
import {
    normalizeScannedId,
    resolveInvoiceIdFromScan,
} from "@/app/lib/normalizeScannedId";
import {
    invoiceStatusClass,
    invoiceStatusLabel,
} from "@/app/lib/invoiceStatus";
import { extractApiMessage } from "@/app/lib/apiError";

const formInputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900";

function buildNotePayload(formData: { title: string; description: string }) {
    const payload: { title?: string; description?: string } = {};
    const t = formData.title.trim();
    const d = formData.description.trim();
    if (t) payload.title = t;
    if (d) payload.description = d;
    return payload;
}

const STATUSES_NEEDING_NEXT_COMPANY = new Set([
    "DISTRIBUTOR_ACCEPTED",
    "AGENT_ACCEPTED",
    "RETAIL_ACCEPTED",
    "WAITING_AGENT",
    "WAITING_RETAIL",
]);

function buildInvoiceUpdateBody(
    status: string | undefined,
    companyType: string | undefined,
    formData: { nextCompanyId: string; title: string; description: string },
    fallbackNextCompanyId?: string | null
): Partial<{
    status: string;
    nextCompanyId: string | null;
    title: string;
    description: string;
}> | null {
    if (!status) return null;

    const body: {
        status: string;
        nextCompanyId?: string | null;
        title?: string;
        description?: string;
    } = { status, ...buildNotePayload(formData) };

    if (companyType === "CUSTOMER") {
        return body;
    }

    if (STATUSES_NEEDING_NEXT_COMPANY.has(status)) {
        const nextId =
            formData.nextCompanyId.trim() ||
            fallbackNextCompanyId?.trim() ||
            "";
        if (!nextId) return null;
        body.nextCompanyId = nextId;
    }

    return body;
}

function OptionalScanNotes({
    formData,
    setFormData,
    onSubmit,
    submitLabel,
}: {
    formData: { title: string; description: string };
    setFormData: Dispatch<
        SetStateAction<{
            title: string;
            nextCompanyId: string;
            status: string;
            description: string;
        }>
    >;
    onSubmit: () => void;
    submitLabel: string;
}) {
    const [showNotes, setShowNotes] = useState(false);

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className="text-sm font-medium text-blue-900 hover:underline"
            >
                {showNotes
                    ? "Sembunyikan catatan (opsional)"
                    : "+ Tambah catatan (opsional)"}
            </button>

            {showNotes && (
                <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
                    <div>
                        <label
                            htmlFor="scan-title-opt"
                            className="mb-1 block text-sm text-slate-700"
                        >
                            Judul{" "}
                            <span className="text-slate-400">(opsional)</span>
                        </label>
                        <input
                            id="scan-title-opt"
                            className={formInputClass}
                            placeholder="Contoh: Barang siap dikirim"
                            value={formData.title}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    title: e.target.value,
                                }))
                            }
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="scan-desc-opt"
                            className="mb-1 block text-sm text-slate-700"
                        >
                            Deskripsi{" "}
                            <span className="text-slate-400">(opsional)</span>
                        </label>
                        <textarea
                            id="scan-desc-opt"
                            rows={2}
                            className={formInputClass}
                            placeholder="Catatan untuk riwayat scan konsumen"
                            value={formData.description}
                            onChange={(e) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    description: e.target.value,
                                }))
                            }
                        />
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={onSubmit}
                className="mt-4 w-full rounded-lg bg-yellow-500 py-2.5 text-sm font-medium text-white hover:bg-yellow-600"
            >
                {submitLabel}
            </button>
            <p className="mt-2 text-xs text-slate-500">
                Catatan kosong tetap bisa lanjut. Isi hanya jika ingin tampil di
                riwayat produk untuk konsumen.
            </p>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${invoiceStatusClass(status)}`}
        >
            {invoiceStatusLabel(status)}
        </span>
    );
}

type Props = { 
    invoiceId: string;
    showButton?: boolean;
    acceptButton?: boolean;
    statusUpdate?: string;
    backHomeLink?: string;
    companyType?: "AGENT" | "RETAIL" | "CUSTOMER";
}

const DetailedInvoices = ({ invoiceId, showButton, statusUpdate, acceptButton, backHomeLink, companyType }: Props) => {
    const router = useRouter();
    const { fetchInvoiceById, updateInvoice , invoice } = useInvoice();
    const { fetchProductById, product, loading: productLoading } = useProduct();
    const { fetchLabels, labels} = useLabels();
    const { fetchAgents, agents, fetchRetails, retails}= useCompany()
    const [openModal, setOpenModal] = useState(false);
    const [scannedCode, setScannedCode] = useState<string | null>(null);
    const [modalInvoice, setModalInvoice] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [formData, setFormData] = useState({
        title: "",
        nextCompanyId: "",
        status: "",
        description: "",
    });

    useEffect(() => {
        if (invoiceId) {
            fetchInvoiceById(invoiceId);
        }
        if(companyType === "AGENT") {
            fetchAgents();
        }
        if(companyType === "RETAIL") {
            fetchRetails();
        }
    }, [invoiceId, fetchAgents, fetchRetails]);

    useEffect(() => {
        if (invoice?.id) {
            fetchLabels();
        }
    }, [invoice, fetchLabels]);

    useEffect(() => {
        if (invoice?.productId != null) {
            fetchProductById(String(invoice.productId));
        }
    }, [invoice?.productId, fetchProductById]);

    useEffect(() => {
        if (agents.length === 1 && !formData.nextCompanyId) {
            setFormData((prev) => ({
                ...prev,
                nextCompanyId: agents[0].id,
            }));
        }
    }, [agents, formData.nextCompanyId]);

    useEffect(() => {
        if (retails.length === 1 && !formData.nextCompanyId) {
            setFormData((prev) => ({
                ...prev,
                nextCompanyId: retails[0].id,
            }));
        }
    }, [retails, formData.nextCompanyId]);

    useEffect(() => {
        const preset = invoice?.nextCompanyId?.trim();
        if (!preset) return;
        setFormData((prev) =>
            prev.nextCompanyId ? prev : { ...prev, nextCompanyId: preset }
        );
    }, [invoice?.nextCompanyId]);

    const getLabelStatus = (labelId: string) => {
        const label = labels?.find((l: any) => l.id === labelId);
        return label?.status || "Unknown";
    };

    const submitScanUpdate = async () => {
        if (!scannedCode) return;

        const resolvedId = resolveInvoiceIdFromScan(scannedCode, invoiceId);
        if (resolvedId !== normalizeScannedId(invoiceId)) {
            setErrorMessage(
                "QR tidak cocok dengan invoice ini. Scan QR invoice atau label produk pada batch yang sama."
            );
            setShowError(true);
            return;
        }

        const payload = buildInvoiceUpdateBody(
            statusUpdate,
            companyType,
            formData,
            invoice?.nextCompanyId
        );
        if (!payload) {
            setErrorMessage(
                companyType === "AGENT"
                    ? "Pilih agen tujuan terlebih dahulu."
                    : companyType === "RETAIL"
                      ? "Pilih retail tujuan terlebih dahulu."
                      : "Status update tidak valid."
            );
            setShowError(true);
            return;
        }

        try {
            await updateInvoice(resolvedId, payload);

            setSuccessMessage(`Invoice ${scannedCode} updated successfully!`);
            setShowSuccess(true);
            setScannedCode(null);
            setFormData({ title: "", status: "", description: "", nextCompanyId: ""});
            setTimeout(() => {
                router.push('/dashboard/pengecekkan-barang');
            }, 2000)
        } catch (err: unknown) {
            setErrorMessage(extractApiMessage(err, "Gagal update Invoice"));
            setShowError(true);
        }
    };

    const handleTerimaBarang = async (invoiceCode: string) => {
        if (!invoiceCode) return;

        const payload = buildInvoiceUpdateBody(
            statusUpdate,
            companyType,
            formData,
            invoice?.nextCompanyId
        );
        if (!payload) {
            setErrorMessage(
                companyType === "AGENT"
                    ? "Pilih agen tujuan terlebih dahulu sebelum menerima barang."
                    : companyType === "RETAIL"
                      ? "Pilih retail tujuan terlebih dahulu sebelum menerima barang."
                      : "Data permintaan tidak lengkap. Pilih perusahaan tujuan (agen/retail) jika diminta."
            );
            setShowError(true);
            return;
        }

        try {
            await updateInvoice(invoiceCode, payload);

            setSuccessMessage(`Invoice ${invoiceCode} updated successfully!`);
            setShowSuccess(true);
            setScannedCode(null);
            setFormData({ title: "", status: "", description: "", nextCompanyId: "" });
            setTimeout(() => {
                router.push(`/dashboard/pengecekkan-barang-${backHomeLink}`);
            }, 2000);
        } catch (err: unknown) {
            setErrorMessage(extractApiMessage(err, "Gagal menerima Invoice"));
            setShowError(true);
        }
    };

    if (!invoice) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <p className="font-semibold text-red-900">Invoice tidak ditemukan</p>
            </div>
        );
    }

    const labelCount = normalizeInvoiceLabelIds(invoice.labelIds).length;
    const productImageMeta = product?.image?.[product.image.length - 1];
    const productImageSrc = productImageMeta
        ? getImageUrl(productImageMeta.path)
        : null;

    return (
        <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-lg">
            <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/40 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Detail Invoice
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                        Unduh invoice resmi atau stiker label QR batch ini
                    </p>
                </div>
                <BatchPdfDownloads
                    invoiceId={invoice.id}
                    labelIds={normalizeInvoiceLabelIds(invoice.labelIds)}
                    layout="stack"
                    className="shrink-0"
                />
            </div>

            <div className="p-6">
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50 via-white to-slate-100/80 p-6">
                        <div className="relative aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200/70">
                            {productLoading ? (
                                <div className="absolute inset-0 animate-pulse bg-slate-200" />
                            ) : productImageSrc ? (
                                <Image
                                    src={productImageSrc}
                                    alt={
                                        productImageMeta?.filename ??
                                        product?.name ??
                                        "Gambar produk"
                                    }
                                    fill
                                    sizes="280px"
                                    className="object-contain p-5"
                                />
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
                                    <IoCubeOutline className="h-12 w-12" />
                                    <span className="text-sm">
                                        Gambar produk tidak tersedia
                                    </span>
                                </div>
                            )}
                        </div>
                        {product?.name && (
                            <p className="mt-4 text-center text-sm font-semibold text-slate-800">
                                {product.name}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col justify-center gap-4">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Invoice ID
                            </p>
                            <h1 className="mt-1 break-all text-xl font-bold leading-snug text-slate-900">
                                {invoice.id}
                            </h1>
                        </div>
                        <StatusBadge status={invoice.status} />
                        {invoice.description ? (
                            <p className="text-sm leading-relaxed text-slate-600">
                                {invoice.description}
                            </p>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
                                <IoCubeOutline className="h-3.5 w-3.5" />
                                {labelCount} produk / label
                            </span>
                            {invoice.title ? (
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                    {invoice.title}
                                </span>
                            ) : null}
                        </div>

                        {scannedCode && (
                            <div className="mt-2 space-y-3">
                                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                                    <IoCheckmarkCircleOutline className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-slate-800">
                                            QR berhasil discan
                                        </p>
                                        <p className="truncate font-mono text-xs text-slate-600">
                                            {scannedCode}
                                        </p>
                                    </div>
                                </div>
                                <OptionalScanNotes
                                    formData={formData}
                                    setFormData={setFormData}
                                    onSubmit={submitScanUpdate}
                                    submitLabel="Lanjutkan"
                                />
                            </div>
                        )}

                        {acceptButton && (
                            <div className="space-y-4">
                                {companyType !== "CUSTOMER" && (
                                    <div>
                                        <DropdownOneSelect
                                            label={
                                                companyType === "AGENT"
                                                    ? "Agen tujuan (rantai mitra)"
                                                    : companyType === "RETAIL"
                                                      ? "Retail tujuan (rantai mitra)"
                                                      : "Perusahaan tujuan"
                                            }
                                            options={(companyType === "AGENT"
                                                ? agents
                                                : companyType === "RETAIL"
                                                  ? retails
                                                  : []
                                            ).map((c) => ({
                                                value: c.id,
                                                label: c.name,
                                            }))}
                                            selected={
                                                formData.nextCompanyId || null
                                            }
                                            onChange={(newCompanyId) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    nextCompanyId:
                                                        newCompanyId || "",
                                                }))
                                            }
                                            placeholder={`Pilih ${companyType === "AGENT" ? "agen" : companyType === "RETAIL" ? "retail" : "perusahaan"}`}
                                        />
                                        {(companyType === "AGENT"
                                            ? agents
                                            : retails
                                        ).length === 0 && (
                                            <p className="mt-2 text-sm text-amber-700">
                                                Daftar{" "}
                                                {companyType === "AGENT"
                                                    ? "agen"
                                                    : "retail"}{" "}
                                                belum tersedia. Hubungi admin
                                                untuk mendaftarkan partner.
                                            </p>
                                        )}
                                    </div>
                                )}
                                <OptionalScanNotes
                                    formData={formData}
                                    setFormData={setFormData}
                                    onSubmit={() => handleTerimaBarang(invoiceId)}
                                    submitLabel="Terima barang"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {showButton && !scannedCode && (
                    <button
                        type="button"
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-4 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition hover:from-amber-600 hover:to-orange-600 hover:shadow-xl"
                        onClick={() => setOpenModal(true)}
                    >
                        <IoQrCodeOutline className="h-5 w-5" />
                        Scan Invoice
                    </button>
                )}

                <div className="mt-8">
                    <div className="mb-4 flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-900">
                            Daftar Produk
                        </h3>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {labelCount} item
                        </span>
                    </div>
                    <div className="space-y-3">
                        {invoice.labelIds?.map((labelId, index) => {
                            const id =
                                typeof labelId === "string"
                                    ? labelId
                                    : labelId?.id;
                            const status = getLabelStatus(id);

                            return (
                                <div
                                    key={id || index}
                                    className="group flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:border-blue-200/80 hover:shadow-md sm:flex-row sm:items-center"
                                >
                                    <div className="flex min-w-0 flex-1 items-center gap-4">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-sm font-bold text-white shadow-sm">
                                            {index + 1}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800">
                                                {invoice.title || "Product"}
                                            </p>
                                            <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                                                {id}
                                            </p>
                                        </div>
                                    </div>
                                    {showButton && (
                                        <StatusBadge status={status} />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
           <InvoiceActionModal
                isOpen={!!modalInvoice}
                title="Konfirmasi Permintaan"
                message={`Apakah Anda yakin untuk menerima invoice ${modalInvoice}?`}
                confirmText="Terima"
                cancelText="Batal"
                onConfirm={async () => {
                    if (!modalInvoice) return;

                    await handleTerimaBarang(modalInvoice);
                    setModalInvoice(null);
                }}
                onCancel={() => setModalInvoice(null)}
            />
            <ScanInvoiceModal
                isOpen={openModal}
                onClose={() => setOpenModal(false)}
                title="Scan invoice"
                description="Scan QR invoice atau label produk untuk verifikasi batch ini."
            >
                <ScanProductAdmin
                    onProductCode={(code) => {
                        setScannedCode(normalizeScannedId(code));
                        setOpenModal(false);
                    }}
                />
            </ScanInvoiceModal>
            <SuccessModal
                isOpen={showSuccess}
                onClose={() => {
                    setShowSuccess(false);
                }}
                title="Invoice Updated"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Invoice Gagal diupdate"
                message={errorMessage}
            />
        </div>
    )
}

export default DetailedInvoices