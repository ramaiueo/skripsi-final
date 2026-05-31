"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
    IoArrowBack,
    IoAdd,
    IoBusiness,
    IoConstruct,
    IoCar,
    IoStorefront,
    IoCheckmarkCircle,
} from "react-icons/io5"
import SuccessModal from "../../../admincomponents/SuccessPopUpModal"
import ErrorPopUpModal from "../../../admincomponents/ErrorPopUpModal"
import { useCompany } from "@/app/hooks/useCompany"
import { CompanyType } from "@/app/type/types"

const COMPANY_TYPES = [
    {
        value: CompanyType.FACTORY,
        label: "Factory",
        desc: "Pabrik pembuat produk",
        icon: IoConstruct,
        gradient: "from-violet-600 to-indigo-700",
        ring: "ring-violet-500",
        bg: "bg-violet-50 border-violet-200",
    },
    {
        value: CompanyType.DISTRIBUTOR,
        label: "Distributor",
        desc: "Distribusi ke agen/retail",
        icon: IoCar,
        gradient: "from-blue-600 to-cyan-700",
        ring: "ring-blue-500",
        bg: "bg-blue-50 border-blue-200",
    },
    {
        value: CompanyType.AGENT,
        label: "Agen",
        desc: "Perantara distribusi",
        icon: IoStorefront,
        gradient: "from-amber-500 to-orange-600",
        ring: "ring-amber-500",
        bg: "bg-amber-50 border-amber-200",
    },
    {
        value: CompanyType.RETAIL,
        label: "Retail",
        desc: "Penjual ke konsumen",
        icon: IoStorefront,
        gradient: "from-emerald-600 to-teal-700",
        ring: "ring-emerald-500",
        bg: "bg-emerald-50 border-emerald-200",
    },
] as const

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

const CreateCompany = () => {
    const router = useRouter()
    const { createCompany } = useCompany()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        name: "",
        companyType: "" as CompanyType | "",
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.name.trim() || !formData.companyType) {
            setErrorMessage("Nama company dan tipe perusahaan wajib diisi.")
            setShowError(true)
            return
        }

        try {
            setSubmitting(true)
            const res = await createCompany({
                name: formData.name.trim(),
                companyType: formData.companyType,
            })
            setSuccessMessage(
                res?.name
                    ? `Company "${res.name}" berhasil dibuat!`
                    : "Company berhasil dibuat!"
            )
            setShowSuccess(true)
            setTimeout(() => router.push("/dashboard/list-company"), 1200)
        } catch {
            setErrorMessage("Gagal membuat company. Periksa data dan coba lagi.")
            setShowError(true)
        } finally {
            setSubmitting(false)
        }
    }

    const selectedType = COMPANY_TYPES.find(
        (t) => t.value === formData.companyType
    )
    const PreviewIcon = selectedType?.icon
    const isBusy = submitting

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
                            Buat Company
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base max-w-lg">
                            Daftarkan perusahaan baru ke rantai pasok blockchain
                            ChainTrack.
                        </p>
                    </div>
                    <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                        <IoAdd className="h-8 w-8 text-cyan-300" aria-hidden />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 space-y-6">
                        <SectionCard
                            icon={IoBusiness}
                            title="Informasi Company"
                            subtitle="Nama legal perusahaan"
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
                        </SectionCard>

                        <SectionCard
                            icon={IoBusiness}
                            title="Tipe Perusahaan"
                            subtitle="Pilih peran dalam rantai pasok — tidak dapat diubah setelah dibuat"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {COMPANY_TYPES.map((type) => {
                                    const Icon = type.icon
                                    const isSelected =
                                        formData.companyType === type.value

                                    return (
                                        <button
                                            key={type.value}
                                            type="button"
                                            onClick={() =>
                                                setFormData((s) => ({
                                                    ...s,
                                                    companyType: type.value,
                                                }))
                                            }
                                            className={`relative text-left rounded-2xl border-2 p-4 transition-all ${
                                                isSelected
                                                    ? `${type.bg} border-transparent ring-2 ${type.ring} shadow-md`
                                                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                                            }`}
                                        >
                                            {isSelected && (
                                                <IoCheckmarkCircle className="absolute top-3 right-3 h-5 w-5 text-blue-600" />
                                            )}
                                            <div
                                                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${type.gradient} text-white mb-3`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <p className="font-bold text-slate-800">
                                                {type.label}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {type.desc}
                                            </p>
                                        </button>
                                    )
                                })}
                            </div>
                        </SectionCard>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        {selectedType && PreviewIcon && (
                            <div
                                className={`rounded-2xl bg-gradient-to-br ${selectedType.gradient} p-6 text-white shadow-lg`}
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/25 mb-4">
                                    <PreviewIcon className="h-8 w-8" />
                                </div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                                    Tipe terpilih
                                </p>
                                <p className="text-2xl font-bold mt-1">
                                    {selectedType.label}
                                </p>
                                <p className="text-sm text-white/80 mt-2">
                                    {selectedType.desc}
                                </p>
                            </div>
                        )}

                        {(formData.name || formData.companyType) && (
                            <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50 to-indigo-50/50 p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <IoBusiness className="h-5 w-5 text-blue-600" />
                                    <span className="text-sm font-bold text-blue-800">
                                        Ringkasan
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
                                    {selectedType && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Tipe
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right">
                                                {selectedType.label}
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        )}

                        {!formData.companyType && (
                            <p className="text-sm text-slate-500 rounded-xl border border-dashed border-slate-200 bg-slate-50/80 p-4 text-center">
                                Pilih tipe perusahaan untuk melihat preview
                            </p>
                        )}
                    </div>
                </div>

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
                            disabled={isBusy}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {isBusy ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                "Simpan Company"
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Company berhasil dibuat"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal membuat company"
                message={errorMessage}
            />
        </div>
    )
}

export default CreateCompany
