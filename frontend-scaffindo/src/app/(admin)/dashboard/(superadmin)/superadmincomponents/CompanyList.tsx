"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
    IoAdd,
    IoBusiness,
    IoCreateOutline,
    IoSearch,
    IoTrashOutline,
    IoStorefront,
    IoCar,
    IoConstruct,
} from "react-icons/io5"
import SuccessModal from "../../admincomponents/SuccessPopUpModal"
import Pagination from "../../admincomponents/Pagination"
import { Company } from "@/app/type/types"
import { useCompany } from "@/app/hooks/useCompany"

const COMPANY_TYPE_FILTERS = [
    { value: "all", label: "Semua" },
    { value: "FACTORY", label: "Factory" },
    { value: "DISTRIBUTOR", label: "Distributor" },
    { value: "AGENT", label: "Agen" },
    { value: "RETAIL", label: "Retail" },
] as const

const COMPANY_TYPE_STYLE: Record<
    string,
    {
        label: string
        icon: React.ComponentType<{ className?: string }>
        gradient: string
        badge: string
        badgeText: string
    }
> = {
    FACTORY: {
        label: "Factory",
        icon: IoConstruct,
        gradient: "from-violet-600 to-indigo-700",
        badge: "bg-violet-100 text-violet-800 border-violet-200",
        badgeText: "Pabrik",
    },
    DISTRIBUTOR: {
        label: "Distributor",
        icon: IoCar,
        gradient: "from-blue-600 to-cyan-700",
        badge: "bg-blue-100 text-blue-800 border-blue-200",
        badgeText: "Distributor",
    },
    AGENT: {
        label: "Agen",
        icon: IoStorefront,
        gradient: "from-amber-500 to-orange-600",
        badge: "bg-amber-100 text-amber-800 border-amber-200",
        badgeText: "Agen",
    },
    RETAIL: {
        label: "Retail",
        icon: IoStorefront,
        gradient: "from-emerald-600 to-teal-700",
        badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
        badgeText: "Retail",
    },
}

function getCompanyStyle(type: string) {
    return (
        COMPANY_TYPE_STYLE[type] ?? {
            label: type,
            icon: IoBusiness,
            gradient: "from-slate-600 to-slate-700",
            badge: "bg-slate-100 text-slate-700 border-slate-200",
            badgeText: type,
        }
    )
}

function CompanyCardSkeleton() {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
            <div className="h-24 bg-slate-200" />
            <div className="p-5 space-y-3">
                <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-1/3" />
                <div className="flex gap-2 pt-2">
                    <div className="h-10 bg-slate-100 rounded-xl flex-1" />
                    <div className="h-10 bg-slate-100 rounded-xl w-24" />
                </div>
            </div>
        </div>
    )
}

const CompanyList = () => {
    const { companies, fetchCompanies, deleteCompany, loading } = useCompany()
    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(9)
    const [selectedType, setSelectedType] = useState<string>("all")
    const [searchQuery, setSearchQuery] = useState("")
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        fetchCompanies()
    }, [fetchCompanies])

    const filteredCompanies = useMemo(() => {
        return companies.filter((company: Company) => {
            const q = searchQuery.toLowerCase()
            const matchSearch =
                company.name?.toLowerCase().includes(q) ||
                company.companyType?.toLowerCase().includes(q)
            const matchType =
                selectedType === "all" || company.companyType === selectedType
            return matchSearch && matchType
        })
    }, [companies, searchQuery, selectedType])

    const displayedCompanies = filteredCompanies.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, selectedType])

    const handleDelete = async (company: Company) => {
        const ok = window.confirm(
            `Hapus company "${company.name}"? Tindakan ini tidak dapat dibatalkan.`
        )
        if (!ok) return

        try {
            setDeletingId(company.id)
            await deleteCompany(company.id)
            setSuccessMessage(`"${company.name}" berhasil dihapus.`)
            setShowSuccess(true)
            await fetchCompanies()
        } catch (error: any) {
            setSuccessMessage(
                error?.response?.data?.message || "Gagal menghapus company."
            )
            setShowSuccess(true)
        } finally {
            setDeletingId(null)
        }
    }

    const typeCounts = useMemo(() => {
        const counts: Record<string, number> = { all: companies.length }
        companies.forEach((c) => {
            counts[c.companyType] = (counts[c.companyType] ?? 0) + 1
        })
        return counts
    }, [companies])

    return (
        <div className="max-w-7xl mx-auto pb-10">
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
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Daftar Company
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base">
                            Kelola perusahaan factory, distributor, agen, dan retail
                            di rantai pasok ChainTrack.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/list-company/create"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-950 text-sm font-bold shadow-lg hover:bg-blue-50 transition-colors shrink-0"
                    >
                        <IoAdd className="h-5 w-5" />
                        Tambah Company
                    </Link>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm mb-6">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="relative flex-1">
                        <IoSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama atau tipe company..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 lg:items-center">
                        {COMPANY_TYPE_FILTERS.map((f) => (
                            <button
                                key={f.value}
                                type="button"
                                onClick={() => setSelectedType(f.value)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                    selectedType === f.value
                                        ? "bg-blue-900 text-white shadow-md"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {f.label}
                                {typeCounts[f.value] !== undefined && (
                                    <span
                                        className={`ml-1.5 ${
                                            selectedType === f.value
                                                ? "text-blue-200"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        ({typeCounts[f.value]})
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredCompanies.length}
                    </span>{" "}
                    company
                    {searchQuery && ` untuk "${searchQuery}"`}
                </p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <CompanyCardSkeleton key={i} />
                    ))}
                </div>
            ) : displayedCompanies.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {displayedCompanies.map((company) => {
                        const style = getCompanyStyle(company.companyType)
                        const Icon = style.icon
                        const isDeleting = deletingId === company.id

                        return (
                            <article
                                key={company.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg hover:border-slate-300/80 transition-all duration-300"
                            >
                                <div
                                    className={`relative h-24 bg-gradient-to-br ${style.gradient} flex items-center px-5`}
                                >
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm ring-1 ring-white/25">
                                        <Icon className="h-7 w-7 text-white" />
                                    </div>
                                    <span
                                        className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                                    >
                                        {style.badgeText}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-5">
                                    <h2 className="text-lg font-bold text-slate-800 leading-snug line-clamp-2">
                                        {company.name}
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Tipe:{" "}
                                        <span className="font-medium text-slate-700">
                                            {style.label}
                                        </span>
                                    </p>

                                    <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2">
                                        <Link
                                            href={`/dashboard/list-company/${company.id}/update`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                                        >
                                            <IoCreateOutline className="h-4 w-4" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(company)}
                                            disabled={isDeleting}
                                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-sm font-semibold text-red-600 border border-red-100 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <IoTrashOutline className="h-4 w-4" />
                                            {isDeleting ? "..." : "Hapus"}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 px-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-4">
                        <IoBusiness className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700">
                        Belum ada company
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                        {searchQuery || selectedType !== "all"
                            ? "Tidak ada company yang cocok dengan filter. Coba ubah pencarian atau tipe."
                            : "Mulai tambahkan company pertama ke rantai pasok."}
                    </p>
                    {!searchQuery && selectedType === "all" && (
                        <Link
                            href="/dashboard/list-company/create"
                            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                        >
                            <IoAdd className="h-5 w-5" />
                            Tambah Company
                        </Link>
                    )}
                </div>
            )}

            {filteredCompanies.length > 0 && !loading && (
                <div className="mt-8">
                    <Pagination
                        totalItems={filteredCompanies.length}
                        itemsPerPage={itemsPerPage}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        onItemsPerPageChange={(items) => {
                            setItemsPerPage(items)
                            setCurrentPage(1)
                        }}
                    />
                </div>
            )}

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Berhasil"
                message={successMessage}
            />
        </div>
    )
}

export default CompanyList
