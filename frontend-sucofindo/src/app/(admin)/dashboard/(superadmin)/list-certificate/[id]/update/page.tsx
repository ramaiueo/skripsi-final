"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
    IoArrowBack,
    IoCheckmarkCircle,
    IoCube,
    IoDocumentText,
    IoRibbon,
    IoTime,
} from "react-icons/io5"
import SuccessModal from "@/app/(admin)/dashboard/admincomponents/SuccessPopUpModal"
import ErrorPopUpModal from "@/app/(admin)/dashboard/admincomponents/ErrorPopUpModal"
import CertificateDownloadButton from "@/app/(admin)/dashboard/admincomponents/CertificateDownloadButton"
import { useProduct } from "@/app/hooks/useProduct"
import { useCertificate } from "@/app/hooks/useCertificate"
import DropdownOneSelect from "../../../superadmincomponents/DropdownOneSelect"

function FormField({
    label,
    hint,
    children,
}: {
    label: string
    hint?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
                {label}
            </label>
            {children}
            {hint && <p className="text-xs text-slate-400">{hint}</p>}
        </div>
    )
}

function SectionCard({
    icon: Icon,
    title,
    subtitle,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>
    title: string
    subtitle?: string
    children: React.ReactNode
}) {
    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50">
            <div className="flex items-start gap-3 mb-5 pb-4 border-b border-slate-100">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-500/25">
                    <Icon className="h-5 w-5" aria-hidden />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800">{title}</h3>
                    {subtitle && (
                        <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
                    )}
                </div>
            </div>
            <div className="space-y-5">{children}</div>
        </section>
    )
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"

function formatDateLabel(dateStr: string) {
    if (!dateStr) return "—"
    try {
        return new Date(dateStr).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        })
    } catch {
        return dateStr
    }
}

function UpdateSkeleton() {
    return (
        <div className="max-w-5xl mx-auto pb-8 space-y-6 animate-pulse">
            <div className="h-36 rounded-2xl bg-slate-200" />
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 h-80 rounded-2xl bg-slate-100" />
                <div className="lg:col-span-2 h-64 rounded-2xl bg-slate-100" />
            </div>
        </div>
    )
}

const UpdateCertificate = () => {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { certificate, fetchCertificateById, updateCertificate, loading } =
        useCertificate()
    const { products, fetchProducts } = useProduct()

    const [showSuccess, setShowSuccess] = useState(false)
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [initialized, setInitialized] = useState(false)

    const [formData, setFormData] = useState({
        name: "",
        expired: "",
        details: "",
        productId: "",
    })

    useEffect(() => {
        if (id) fetchCertificateById(id)
        fetchProducts()
    }, [id, fetchCertificateById, fetchProducts])

    useEffect(() => {
        if (!certificate) return

        const formattedDate = certificate.expired
            ? new Date(certificate.expired).toISOString().split("T")[0]
            : ""

        setFormData({
            name: certificate.name ?? "",
            expired: formattedDate,
            details: certificate.details ?? "",
            productId: String(certificate.productId ?? ""),
        })
        setInitialized(true)
    }, [certificate])

    const handleFieldChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!id) return

        if (
            !formData.name.trim() ||
            !formData.expired ||
            !formData.details.trim() ||
            !formData.productId
        ) {
            setErrorMessage(
                "Nama, tanggal berlaku, detail, dan produk wajib diisi."
            )
            setShowError(true)
            return
        }

        try {
            setSubmitting(true)
            const data = new FormData()
            data.append("name", formData.name.trim())
            data.append("expired", formData.expired)
            data.append("details", formData.details.trim())
            data.append("productId", formData.productId)

            await updateCertificate(id, data)
            setShowSuccess(true)
            setTimeout(() => router.push("/dashboard/list-certificate"), 2200)
        } catch {
            setErrorMessage("Gagal memperbarui sertifikat. Periksa data dan coba lagi.")
            setShowError(true)
        } finally {
            setSubmitting(false)
        }
    }

    const selectedProduct = products.find(
        (p) => String(p.id) === formData.productId
    )
    const docPath = certificate?.document?.[0]?.path
    const docFilename =
        certificate?.document?.[0]?.filename ??
        (docPath ? docPath.split(/[/\\]/).pop() : null)

    if (loading && !initialized) {
        return <UpdateSkeleton />
    }

    return (
        <div className="max-w-5xl mx-auto pb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Link
                            href="/dashboard/list-certificate"
                            className="inline-flex items-center gap-1.5 text-sm text-cyan-200/90 hover:text-white transition-colors mb-3"
                        >
                            <IoArrowBack className="h-4 w-4" />
                            Kembali ke daftar sertifikat
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Edit Sertifikat
                        </h1>
                        <p className="text-teal-200/80 mt-1.5 text-sm sm:text-base max-w-lg">
                            Perbarui data sertifikat. Dokumen PDF akan dibuat
                            ulang otomatis setelah disimpan.
                        </p>
                        {id && (
                            <p className="mt-2 font-mono text-xs text-teal-300/90">
                                ID: {id}
                            </p>
                        )}
                    </div>
                    <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                        <IoRibbon className="h-8 w-8 text-emerald-300" aria-hidden />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 space-y-6">
                        <SectionCard
                            icon={IoRibbon}
                            title="Informasi Sertifikat"
                            subtitle="Nama, masa berlaku, dan keterangan"
                        >
                            <FormField
                                label="Nama Sertifikat"
                                hint="Contoh: ISO 9001, Halal, SNI"
                            >
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleFieldChange("name", e.target.value)
                                    }
                                    placeholder="Masukkan nama sertifikat"
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField
                                label="Berlaku Hingga"
                                hint="Tanggal kedaluwarsa sertifikat"
                            >
                                <div className="relative">
                                    <IoTime className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                                    <input
                                        type="date"
                                        value={formData.expired}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                "expired",
                                                e.target.value
                                            )
                                        }
                                        className={`${inputClass} pl-11`}
                                    />
                                </div>
                            </FormField>

                            <FormField label="Detail / Keterangan">
                                <textarea
                                    value={formData.details}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            "details",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Jelaskan cakupan, nomor sertifikat, atau informasi penting lainnya..."
                                    rows={4}
                                    className={`${inputClass} resize-none`}
                                />
                            </FormField>
                        </SectionCard>

                        <SectionCard
                            icon={IoCube}
                            title="Produk Terkait"
                            subtitle="Pilih produk yang memiliki sertifikat ini"
                        >
                            <FormField label="Produk">
                                <DropdownOneSelect
                                    options={products.map((p) => ({
                                        value: String(p.id),
                                        label: p.name,
                                    }))}
                                    selected={formData.productId || null}
                                    onChange={(val) =>
                                        handleFieldChange("productId", val || "")
                                    }
                                    placeholder="Pilih produk"
                                />
                            </FormField>
                        </SectionCard>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <SectionCard
                            icon={IoDocumentText}
                            title="Dokumen Sertifikat"
                            subtitle="PDF resmi — diperbarui otomatis saat simpan"
                        >
                            {docPath ? (
                                <div className="rounded-2xl border-2 border-teal-200 bg-teal-50/50 p-5">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-600">
                                            <IoDocumentText className="h-6 w-6" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-slate-800 text-sm">
                                                {docFilename ?? "Dokumen PDF"}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                Sertifikat resmi ChainTrack
                                            </p>
                                        </div>
                                    </div>
                                    {id && (
                                        <div className="mt-4">
                                            <CertificateDownloadButton
                                                variant="full"
                                                filePath={docPath}
                                                certificateId={id}
                                                certificateName={
                                                    certificate?.name
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                                    Belum ada dokumen. Simpan perubahan untuk
                                    membuat PDF.
                                </p>
                            )}
                            <ul className="space-y-2 text-xs text-slate-600">
                                <li className="flex items-start gap-2">
                                    <IoCheckmarkCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                    PDF digenerate ulang setiap kali Anda simpan
                                </li>
                                <li className="flex items-start gap-2">
                                    <IoCheckmarkCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                                    Unduh versi terakhir dengan tombol di atas
                                </li>
                            </ul>
                        </SectionCard>

                        {(formData.name || selectedProduct) && (
                            <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50/50 p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <IoRibbon className="h-5 w-5 text-emerald-600" />
                                    <span className="text-sm font-bold text-emerald-800">
                                        Ringkasan perubahan
                                    </span>
                                </div>
                                <dl className="space-y-2 text-sm">
                                    {formData.name && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Sertifikat
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%]">
                                                {formData.name}
                                            </dd>
                                        </div>
                                    )}
                                    {formData.expired && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Berlaku
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right">
                                                {formatDateLabel(formData.expired)}
                                            </dd>
                                        </div>
                                    )}
                                    {selectedProduct && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Produk
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%] truncate">
                                                {selectedProduct.name}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        )}
                    </div>
                </div>

                <div className="sticky bottom-0 z-10 -mx-2 px-2 py-4 bg-[#F7F8FA]/95 backdrop-blur-md border-t border-slate-200/80 rounded-2xl">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 max-w-5xl mx-auto">
                        <Link
                            href="/dashboard/list-certificate"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-bold shadow-lg shadow-teal-500/30 hover:shadow-teal-500/40 hover:from-teal-500 hover:to-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {submitting ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <IoDocumentText className="h-4 w-4" />
                                    Simpan Perubahan
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Sertifikat diperbarui"
                message="Perubahan data telah disimpan."
                details={[
                    "Dokumen PDF resmi digenerate ulang",
                    "Data sertifikat tersinkron di sistem",
                ]}
                redirectHint="Mengalihkan ke daftar sertifikat…"
                showButton={false}
                autoCloseMs={2200}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal memperbarui sertifikat"
                message={errorMessage}
            />
        </div>
    )
}

export default UpdateCertificate
