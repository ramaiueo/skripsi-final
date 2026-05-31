"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
    IoArrowBack,
    IoBusiness,
    IoEyeOffOutline,
    IoEyeOutline,
    IoLockClosed,
    IoMail,
    IoPerson,
    IoPersonAdd,
    IoShield,
} from "react-icons/io5"
import SuccessModal from "../../admincomponents/SuccessPopUpModal"
import ErrorPopUpModal from "../../admincomponents/ErrorPopUpModal"
import { useUser } from "@/app/hooks/useUser"
import { useCompany } from "@/app/hooks/useCompany"
import DropdownOneSelect from "./DropdownOneSelect"

const SUB_ROLE_OPTIONS = [
    { value: "ADMIN", label: "Admin" },
    { value: "USER", label: "User" },
]

const ROLE_LABELS: Record<string, string> = {
    FACTORY: "Factory",
    DISTRIBUTOR: "Distributor",
    AGENT: "Agen",
    RETAIL: "Retail",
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
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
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
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"

const CreateAdmin = () => {
    const router = useRouter()
    const { fetchCompanies, companies } = useCompany()
    const { createUser, loading } = useUser()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        companyId: "",
        role: "",
        subRole: "",
    })

    useEffect(() => {
        fetchCompanies()
    }, [fetchCompanies])

    useEffect(() => {
        if (!formData.companyId) return
        const selectedCompany = companies.find((c) => c.id === formData.companyId)
        if (selectedCompany) {
            setFormData((prev) => ({
                ...prev,
                role: selectedCompany.companyType,
            }))
        }
    }, [formData.companyId, companies])

    const handleFieldChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.companyId ||
            !formData.subRole
        ) {
            setErrorMessage(
                "Nama, email, password, company, dan sub role wajib diisi."
            )
            setShowError(true)
            return
        }

        if (formData.password.length < 6) {
            setErrorMessage("Password minimal 6 karakter.")
            setShowError(true)
            return
        }

        try {
            setSubmitting(true)
            const res = await createUser({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
                companyId: formData.companyId,
                role: formData.role,
                subRole: formData.subRole,
            })
            setSuccessMessage(
                res?.name
                    ? `Admin "${res.name}" berhasil dibuat!`
                    : "Admin berhasil dibuat!"
            )
            setShowSuccess(true)
            setTimeout(() => router.push("/dashboard/list-admin"), 1200)
        } catch {
            setErrorMessage("Gagal membuat admin. Periksa data dan coba lagi.")
            setShowError(true)
        } finally {
            setSubmitting(false)
        }
    }

    const selectedCompany = companies.find((c) => c.id === formData.companyId)
    const subRoleLabel =
        SUB_ROLE_OPTIONS.find((o) => o.value === formData.subRole)?.label ?? ""
    const roleLabel = ROLE_LABELS[formData.role] ?? formData.role
    const isBusy = submitting || loading

    return (
        <div className="max-w-5xl mx-auto pb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-violet-500/15 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Link
                            href="/dashboard/list-admin"
                            className="inline-flex items-center gap-1.5 text-sm text-violet-200/90 hover:text-white transition-colors mb-3"
                        >
                            <IoArrowBack className="h-4 w-4" />
                            Kembali ke daftar admin
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Buat Admin
                        </h1>
                        <p className="text-indigo-200/80 mt-1.5 text-sm sm:text-base max-w-lg">
                            Daftarkan akun admin baru untuk perusahaan di rantai
                            pasok ChainTrack.
                        </p>
                    </div>
                    <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                        <IoPersonAdd className="h-8 w-8 text-violet-300" aria-hidden />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 space-y-6">
                        <SectionCard
                            icon={IoPerson}
                            title="Data Pribadi"
                            subtitle="Nama lengkap dan kontak email"
                        >
                            <FormField label="Nama Lengkap">
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleFieldChange("name", e.target.value)
                                    }
                                    placeholder="Contoh: Budi Santoso"
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Email">
                                <div className="relative">
                                    <IoMail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                "email",
                                                e.target.value
                                            )
                                        }
                                        placeholder="admin@perusahaan.com"
                                        className={`${inputClass} pl-11`}
                                    />
                                </div>
                            </FormField>
                        </SectionCard>

                        <SectionCard
                            icon={IoLockClosed}
                            title="Keamanan Akun"
                            subtitle="Password untuk login pertama kali"
                        >
                            <FormField
                                label="Password"
                                hint="Minimal 6 karakter"
                            >
                                <div className="relative">
                                    <input
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        value={formData.password}
                                        onChange={(e) =>
                                            handleFieldChange(
                                                "password",
                                                e.target.value
                                            )
                                        }
                                        placeholder="Masukkan password"
                                        className={`${inputClass} pr-12`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan password"
                                                : "Tampilkan password"
                                        }
                                    >
                                        {showPassword ? (
                                            <IoEyeOffOutline className="h-5 w-5" />
                                        ) : (
                                            <IoEyeOutline className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                            </FormField>
                        </SectionCard>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <SectionCard
                            icon={IoBusiness}
                            title="Peran & Company"
                            subtitle="Role mengikuti tipe company yang dipilih"
                        >
                            <FormField label="Company">
                                <DropdownOneSelect
                                    options={companies.map((c) => ({
                                        value: c.id,
                                        label: `${c.name} (${c.companyType})`,
                                    }))}
                                    selected={formData.companyId || null}
                                    onChange={(val) =>
                                        handleFieldChange("companyId", val || "")
                                    }
                                    placeholder="Pilih company"
                                />
                            </FormField>

                            <FormField label="Role" hint="Otomatis dari tipe company">
                                <div
                                    className={`${inputClass} bg-slate-100 text-slate-600 cursor-not-allowed flex items-center gap-2`}
                                >
                                    <IoShield className="h-5 w-5 shrink-0 text-slate-400" />
                                    <span>
                                        {formData.role
                                            ? roleLabel
                                            : "Pilih company terlebih dahulu"}
                                    </span>
                                </div>
                            </FormField>

                            <FormField label="Sub Role">
                                <DropdownOneSelect
                                    options={SUB_ROLE_OPTIONS}
                                    selected={formData.subRole || null}
                                    onChange={(val) =>
                                        handleFieldChange("subRole", val || "")
                                    }
                                    placeholder="Pilih sub role"
                                />
                            </FormField>
                        </SectionCard>

                        {(formData.name || selectedCompany) && (
                            <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 to-violet-50/50 p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <IoPersonAdd className="h-5 w-5 text-indigo-600" />
                                    <span className="text-sm font-bold text-indigo-800">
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
                                    {formData.email && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Email
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%] truncate">
                                                {formData.email}
                                            </dd>
                                        </div>
                                    )}
                                    {selectedCompany && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Company
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%] truncate">
                                                {selectedCompany.name}
                                            </dd>
                                        </div>
                                    )}
                                    {formData.role && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Role
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right">
                                                {roleLabel}
                                            </dd>
                                        </div>
                                    )}
                                    {subRoleLabel && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Sub role
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right">
                                                {subRoleLabel}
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
                            href="/dashboard/list-admin"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={isBusy}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {isBusy ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                "Simpan Admin"
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Admin berhasil dibuat"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal membuat admin"
                message={errorMessage}
            />
        </div>
    )
}

export default CreateAdmin
