"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
    IoArrowBack,
    IoBusiness,
    IoCreate,
    IoPricetags,
    IoConstruct,
    IoCar,
    IoStorefront,
} from "react-icons/io5"
import SuccessModal from "@/app/(admin)/dashboard/admincomponents/SuccessPopUpModal"
import ErrorPopUpModal from "@/app/(admin)/dashboard/admincomponents/ErrorPopUpModal"
import { useCompany } from "@/app/hooks/useCompany"
import SupplyChainPartnersPanel from "../../../superadmincomponents/SupplyChainPartnersPanel"

const COMPANY_TYPE_STYLE: Record<
    string,
    {
        label: string
        badgeText: string
        icon: React.ComponentType<{ className?: string }>
        gradient: string
    }
> = {
    FACTORY: {
        label: "Factory",
        badgeText: "Pabrik",
        icon: IoConstruct,
        gradient: "from-violet-600 to-indigo-700",
    },
    DISTRIBUTOR: {
        label: "Distributor",
        badgeText: "Distributor",
        icon: IoCar,
        gradient: "from-blue-600 to-cyan-700",
    },
    AGENT: {
        label: "Agen",
        badgeText: "Agen",
        icon: IoStorefront,
        gradient: "from-amber-500 to-orange-600",
    },
    RETAIL: {
        label: "Retail",
        badgeText: "Retail",
        icon: IoStorefront,
        gradient: "from-emerald-600 to-teal-700",
    },
}

function getCompanyStyle(type: string) {
    return (
        COMPANY_TYPE_STYLE[type] ?? {
            label: type,
            badgeText: type,
            icon: IoBusiness,
            gradient: "from-slate-600 to-slate-700",
        }
    )
}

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
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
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
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"

export default function UpdateCompany() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { company, fetchCompanyById, updateCompany, loading } = useCompany()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [hydrated, setHydrated] = useState(false)

    const [formData, setFormData] = useState({
        name: "",
        companyType: "",
    })

    useEffect(() => {
        if (id) fetchCompanyById(id)
    }, [id, fetchCompanyById])

    useEffect(() => {
        if (!company || hydrated) return
        setFormData({
            name: company.name ?? "",
            companyType: company.companyType ?? "",
        })
        setHydrated(true)
    }, [company, hydrated])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!id) return

        if (!formData.name.trim()) {
            setErrorMessage("Nama company wajib diisi.")
            setShowError(true)
            return
        }

        try {
            setSubmitting(true)
            await updateCompany(id, { name: formData.name.trim() })
            setSuccessMessage("Company berhasil diperbarui!")
            setShowSuccess(true)
            setTimeout(() => router.push("/dashboard/list-company"), 1200)
        } catch {
            setErrorMessage("Gagal memperbarui company. Coba lagi.")
            setShowError(true)
        } finally {
            setSubmitting(false)
        }
    }

    const typeStyle = getCompanyStyle(formData.companyType)
    const TypeIcon = typeStyle.icon
    const isLoading = loading && !company

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto pb-8 animate-pulse space-y-6">
                <div className="h-32 rounded-2xl bg-slate-200" />
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 h-64 rounded-2xl bg-slate-200" />
                    <div className="lg:col-span-2 h-64 rounded-2xl bg-slate-200" />
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto pb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Link
                            href="/dashboard/list-company"
                            className="inline-flex items-center gap-1.5 text-sm text-cyan-200/90 hover:text-white transition-colors mb-3"
                        >
                            <IoArrowBack className="h-4 w-4" />
                            Kembali ke daftar company
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Edit Company
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base max-w-lg">
                            {company?.name
                                ? `Perbarui data "${company.name}"`
                                : "Perbarui informasi company di sistem ChainTrack."}
                        </p>
                    </div>
                    <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                        <IoCreate className="h-8 w-8 text-cyan-300" aria-hidden />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3">
                        <SectionCard
                            icon={IoBusiness}
                            title="Informasi Company"
                            subtitle="Nama dapat diubah; tipe company tetap setelah dibuat"
                        >
                            <FormField
                                label="Nama Company"
                                hint="Contoh: PT. Sepatu Kencana"
                            >
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData((s) => ({
                                            ...s,
                                            name: e.target.value,
                                        }))
                                    }
                                    placeholder="Masukkan nama perusahaan"
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Tipe Company">
                                <div
                                    className={`${inputClass} bg-slate-100 text-slate-600 cursor-not-allowed flex items-center gap-2`}
                                >
                                    <TypeIcon className="h-5 w-5 shrink-0 text-slate-500" />
                                    <span>{typeStyle.label}</span>
                                    <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-slate-400">
                                        {formData.companyType}
                                    </span>
                                </div>
                            </FormField>
                        </SectionCard>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        {formData.companyType && (
                            <div
                                className={`rounded-2xl bg-gradient-to-br ${typeStyle.gradient} p-6 text-white shadow-lg`}
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/25 mb-4">
                                    <TypeIcon className="h-8 w-8" />
                                </div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                                    Tipe perusahaan
                                </p>
                                <p className="text-2xl font-bold mt-1">
                                    {typeStyle.badgeText}
                                </p>
                                <p className="text-sm text-white/80 mt-2">
                                    Peran ini dalam rantai pasok tidak dapat
                                    diubah setelah company dibuat.
                                </p>
                            </div>
                        )}

                        {(formData.name || formData.companyType) && (
                            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/50 p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <IoPricetags className="h-5 w-5 text-amber-600" />
                                    <span className="text-sm font-bold text-amber-800">
                                        Ringkasan perubahan
                                    </span>
                                </div>
                                <dl className="space-y-2 text-sm">
                                    {formData.name && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Nama
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%]">
                                                {formData.name}
                                            </dd>
                                        </div>
                                    )}
                                    {formData.companyType && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Tipe
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right">
                                                {typeStyle.label}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        )}
                    </div>
                </div>

                {id && (
                    <SupplyChainPartnersPanel
                        companyId={id}
                        companyName={formData.name || company?.name}
                        companyType={formData.companyType || company?.companyType}
                    />
                )}

                <div className="sticky bottom-0 z-10 -mx-2 px-2 py-4 bg-[#F7F8FA]/95 backdrop-blur-md border-t border-slate-200/80 rounded-2xl">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 max-w-5xl mx-auto">
                        <Link
                            href="/dashboard/list-company"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting || !hydrated}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold shadow-lg shadow-amber-500/30 hover:shadow-amber-500/40 hover:from-amber-400 hover:to-orange-400 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {submitting ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                "Simpan Perubahan"
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Company berhasil diperbarui"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal memperbarui company"
                message={errorMessage}
            />
        </div>
    )
}
