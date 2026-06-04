"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
    IoArrowBack,
    IoBusinessOutline,
    IoCubeOutline,
    IoCheckmarkDoneOutline,
    IoPrintOutline,
    IoQrCodeOutline,
} from "react-icons/io5";
import { useProduct } from "@/app/hooks/useProduct";
import { getImageUrl } from "@/app/lib/path";
import { getCategoryLabel } from "@/app/lib/categoryLabels";
import { useInvoice } from "@/app/hooks/useInvoices";
import { useCompany } from "@/app/hooks/useCompany";
import DropdownOneSelect from "../(superadmin)/superadmincomponents/DropdownOneSelect";
import ErrorPopUpModal from "./ErrorPopUpModal";

const QUANTITY_PRESETS = [10, 50, 100, 200] as const;

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25";

function formatIdr(price: string) {
    const n = Number(price);
    if (Number.isNaN(n)) return price;
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(n);
}

interface DetailedProductProps {
    productId: string;
}

export default function DetailedProduct({ productId }: DetailedProductProps) {
    const router = useRouter();
    const { fetchProductById, product, loading } = useProduct();
    const { fetchDistributors, distributors } = useCompany();
    const { createInvoice } = useInvoice();
    const [showQcPrompt, setShowQcPrompt] = useState(false);
    const [createdInvoiceId, setCreatedInvoiceId] = useState<string | null>(null);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        nextCompanyId: "",
        totalLabel: "",
    });

    useEffect(() => {
        if (productId) {
            fetchProductById(productId);
        }
        fetchDistributors();
    }, [productId, fetchProductById, fetchDistributors]);

    const selectedDistributor = useMemo(
        () => distributors.find((d) => d.id === formData.nextCompanyId),
        [distributors, formData.nextCompanyId]
    );

    const totalPieces = Number(formData.totalLabel) || 0;
    const canSubmit =
        totalPieces > 0 && formData.nextCompanyId.length > 0 && !submitting;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit || !product) return;

        const payload = {
            productId: Number(productId),
            nextCompanyId: formData.nextCompanyId,
            totalLabel: totalPieces,
            title: `Label for ${product.name}`,
            description: `Printing ${totalPieces} labels for ${product.name} to ${
                selectedDistributor?.name || "Distributor"
            }`,
        };

        try {
            setSubmitting(true);
            const res = await createInvoice(payload);
            setCreatedInvoiceId(res.id);
            setShowQcPrompt(true);
        } catch {
            setErrorMessage("Gagal membuat invoice. Periksa jumlah label dan distributor.");
            setShowError(true);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full max-w-6xl mx-auto space-y-6 animate-pulse">
                <div className="h-5 w-40 rounded-lg bg-slate-200" />
                <div className="grid gap-6 lg:grid-cols-5">
                    <div className="lg:col-span-2 h-[28rem] rounded-2xl bg-slate-200" />
                    <div className="lg:col-span-3 h-[28rem] rounded-2xl bg-slate-200" />
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="max-w-lg mx-auto rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <p className="font-semibold text-red-900">Produk tidak ditemukan</p>
                <Link
                    href="/dashboard/print-label"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-900 hover:underline"
                >
                    <IoArrowBack className="h-4 w-4" />
                    Kembali ke daftar produk
                </Link>
            </div>
        );
    }

    const imageMeta = product.image[product.image.length - 1];
    const batchCount = product.invoice?.length ?? 0;

    return (
        <div className="w-full max-w-6xl mx-auto">
            <Link
                href="/dashboard/print-label"
                className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-900 transition-colors"
            >
                <IoArrowBack className="h-4 w-4" />
                Kembali ke Print Label Barang
            </Link>

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Generate QR Label
                </h1>
                <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                    Daftarkan batch produksi, lalu isi QC Checklist. QR label
                    PDF baru dapat diunduh setelah batch lolos QC.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
                {/* Product panel */}
                <aside className="lg:col-span-2 space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                        <div className="relative aspect-[5/4] min-h-[220px] sm:min-h-[260px] bg-gradient-to-b from-slate-50 via-white to-slate-100/80 ring-1 ring-inset ring-slate-200/40">
                            <div className="absolute inset-6 sm:inset-8">
                                <Image
                                    src={getImageUrl(imageMeta.path)}
                                    alt={imageMeta?.filename ?? "Product image"}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 320px"
                                    className="object-contain object-center drop-shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
                                    priority
                                />
                            </div>
                        </div>
                        <div className="p-5 space-y-3">
                            <div className="flex flex-wrap gap-2">
                                {product.category?.map((cat) => (
                                    <span
                                        key={cat}
                                        className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-900"
                                    >
                                        {getCategoryLabel(cat)}
                                    </span>
                                ))}
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 leading-snug">
                                {product.name}
                            </h2>
                            <p className="text-sm text-slate-600 leading-relaxed">
                                {product.description}
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                                <div className="rounded-xl bg-slate-50 px-3 py-2 min-w-[7rem]">
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Harga
                                    </p>
                                    <p className="text-sm font-bold text-slate-900">
                                        {formatIdr(product.price)}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-slate-50 px-3 py-2 min-w-[7rem]">
                                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Batch invoice
                                    </p>
                                    <p className="text-sm font-bold text-slate-900">
                                        {batchCount} kali
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
                        <p className="font-semibold flex items-center gap-2">
                            <IoQrCodeOutline className="h-4 w-4 shrink-0" />
                            Alur: batch → QC → QR label
                        </p>
                        <p className="mt-1 text-amber-900/90 text-xs leading-relaxed">
                            Tombol di bawah hanya mendaftarkan batch invoice.
                            QR label digenerate otomatis setelah lolos QC
                            Checklist, lalu diunduh dari halaman QC.
                        </p>
                    </div>
                </aside>

                {/* Print form panel */}
                <section className="lg:col-span-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-6 flex items-start gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                                <IoPrintOutline className="h-5 w-5" />
                            </span>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Konfigurasi cetak label
                                </h2>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    Isi jumlah unit dan tujuan distributor
                                </p>
                            </div>
                        </div>

                        <ol className="mb-6 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-600 sm:text-xs">
                            {[
                                "Jumlah label",
                                "Pilih distributor",
                                "Lolos QC → unduh QR",
                            ].map((step, i) => (
                                <li
                                    key={step}
                                    className="rounded-lg border border-slate-100 bg-slate-50/80 px-2 py-2"
                                >
                                    <span className="text-amber-600 mr-1">
                                        {i + 1}.
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>

                        <form
                            id="print-label-form"
                            onSubmit={handleSubmit}
                            className="space-y-6"
                        >
                            <div>
                                <label
                                    htmlFor="totalLabel"
                                    className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800"
                                >
                                    <IoCubeOutline className="h-4 w-4 text-slate-500" />
                                    Jumlah label (unit)
                                </label>
                                <input
                                    type="number"
                                    id="totalLabel"
                                    min={1}
                                    value={formData.totalLabel}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            totalLabel: e.target.value,
                                        }))
                                    }
                                    placeholder="Contoh: 100"
                                    className={inputClass}
                                />
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {QUANTITY_PRESETS.map((qty) => (
                                        <button
                                            key={qty}
                                            type="button"
                                            onClick={() =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    totalLabel: String(qty),
                                                }))
                                            }
                                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                                formData.totalLabel ===
                                                String(qty)
                                                    ? "border-amber-500 bg-amber-50 text-amber-900"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/50"
                                            }`}
                                        >
                                            {qty} pcs
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    <IoBusinessOutline className="h-4 w-4 text-slate-500" />
                                    Distributor tujuan
                                </div>
                                <DropdownOneSelect
                                    label=""
                                    options={distributors.map((c) => ({
                                        value: c.id,
                                        label: c.name,
                                    }))}
                                    selected={formData.nextCompanyId || null}
                                    onChange={(newCompanyId) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            nextCompanyId: newCompanyId || "",
                                        }))
                                    }
                                    placeholder="Pilih distributor"
                                />
                            </div>

                            {(totalPieces > 0 || selectedDistributor) && (
                                <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm text-blue-950">
                                    <p className="font-semibold text-blue-900">
                                        Ringkasan batch
                                    </p>
                                    <ul className="mt-2 space-y-1 text-blue-900/90">
                                        <li>
                                            Produk:{" "}
                                            <strong>{product.name}</strong>
                                        </li>
                                        <li>
                                            Jumlah QR label:{" "}
                                            <strong>
                                                {totalPieces > 0
                                                    ? `${totalPieces} unit`
                                                    : "—"}
                                            </strong>
                                        </li>
                                        <li>
                                            Dikirim ke:{" "}
                                            <strong>
                                                {selectedDistributor?.name ??
                                                    "Belum dipilih"}
                                            </strong>
                                        </li>
                                    </ul>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={!canSubmit}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-amber-500/25 transition-all hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                            >
                                <IoPrintOutline className="h-5 w-5" />
                                {submitting
                                    ? "Mendaftarkan batch..."
                                    : "Daftarkan batch & lanjut QC"}
                            </button>
                        </form>
                    </div>
                </section>
            </div>

            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Invoice gagal dibuat"
                message={errorMessage}
            />

            {showQcPrompt && createdInvoiceId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]">
                    <div
                        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-center"
                        role="dialog"
                        aria-labelledby="qc-prompt-title"
                    >
                        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-800">
                            <IoCheckmarkDoneOutline className="h-7 w-7" />
                        </span>
                        <h2
                            id="qc-prompt-title"
                            className="text-xl font-bold text-slate-900"
                        >
                            Batch berhasil terdaftar
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            <span className="font-mono font-semibold text-slate-800">
                                {createdInvoiceId}
                            </span>{" "}
                            siap di-QC. QR label akan digenerate setelah batch{" "}
                            <strong>lolos QC Checklist</strong>.
                        </p>
                        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
                            <Link
                                href={`/dashboard/qc-checklist/${encodeURIComponent(createdInvoiceId)}?tab=pending`}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 transition-colors"
                                onClick={() => setShowQcPrompt(false)}
                            >
                                <IoCheckmarkDoneOutline className="h-5 w-5" />
                                Isi QC sekarang
                            </Link>
                            <button
                                type="button"
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                                onClick={() => {
                                    setShowQcPrompt(false);
                                    router.push("/dashboard/print-label");
                                }}
                            >
                                Nanti saja
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
