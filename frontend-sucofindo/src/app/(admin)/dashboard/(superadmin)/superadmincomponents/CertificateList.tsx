"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
    IoAdd,
    IoCreateOutline,
    IoDocumentText,
    IoRibbon,
    IoSearch,
    IoTrashOutline,
    IoTime,
    IoCube,
} from "react-icons/io5"
import SuccessModal from "../../admincomponents/SuccessPopUpModal"
import Pagination from "../../admincomponents/Pagination"
import CertificateDownloadButton from "../../admincomponents/CertificateDownloadButton"
import { Certificate } from "@/app/type/types"
import { useCertificate } from "@/app/hooks/useCertificate"
import { useProduct } from "@/app/hooks/useProduct"

function formatExpired(date: string) {
    if (!date) return "—"
    try {
        return new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
        })
    } catch {
        return date
    }
}

function isExpired(date: string) {
    if (!date) return false
    try {
        return new Date(date) < new Date()
    } catch {
        return false
    }
}

function CertificateCardSkeleton() {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
            <div className="h-20 bg-slate-200" />
            <div className="p-5 space-y-3">
                <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="flex gap-2 pt-2">
                    <div className="h-10 bg-slate-100 rounded-xl flex-1" />
                    <div className="h-10 bg-slate-100 rounded-xl w-24" />
                </div>
            </div>
        </div>
    )
}

const CertificateList = () => {
    const { certificates, fetchCertificates, deleteCertificate, loading } =
        useCertificate()
    const { products, fetchProducts } = useProduct()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(9)
    const [searchQuery, setSearchQuery] = useState("")
    const [statusFilter, setStatusFilter] = useState<"all" | "active" | "expired">(
        "all"
    )
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        fetchCertificates()
        fetchProducts()
    }, [fetchCertificates, fetchProducts])

    const productNameMap = useMemo(() => {
        const map: Record<string, string> = {}
        products.forEach((p) => {
            map[String(p.id)] = p.name
        })
        return map
    }, [products])

    const filteredCertificates = useMemo(() => {
        return certificates.filter((cert: Certificate) => {
            const q = searchQuery.toLowerCase()
            const productName =
                productNameMap[cert.productId]?.toLowerCase() ?? ""
            const matchSearch =
                cert.name?.toLowerCase().includes(q) ||
                cert.details?.toLowerCase().includes(q) ||
                productName.includes(q)

            const expired = isExpired(cert.expired)
            const matchStatus =
                statusFilter === "all" ||
                (statusFilter === "expired" && expired) ||
                (statusFilter === "active" && !expired)

            return matchSearch && matchStatus
        })
    }, [certificates, searchQuery, statusFilter, productNameMap])

    const displayedCertificates = filteredCertificates.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const statusCounts = useMemo(() => {
        let active = 0
        let expired = 0
        certificates.forEach((c) => {
            if (isExpired(c.expired)) expired++
            else active++
        })
        return { all: certificates.length, active, expired }
    }, [certificates])

    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, statusFilter])

    const handleDelete = async (cert: Certificate) => {
        const ok = window.confirm(
            `Hapus sertifikat "${cert.name}"? Tindakan ini tidak dapat dibatalkan.`
        )
        if (!ok) return

        try {
            setDeletingId(cert.id)
            await deleteCertificate(cert.id)
            setSuccessMessage(`"${cert.name}" berhasil dihapus.`)
            setShowSuccess(true)
            await fetchCertificates()
        } catch (error: any) {
            setSuccessMessage(
                error?.response?.data?.message || "Gagal menghapus sertifikat."
            )
            setShowSuccess(true)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="max-w-7xl mx-auto pb-10">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Daftar Sertifikat
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base">
                            Kelola sertifikasi dan dokumen legal produk di
                            sistem ChainTrack.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/list-certificate/create"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-950 text-sm font-bold shadow-lg hover:bg-blue-50 transition-colors shrink-0"
                    >
                        <IoAdd className="h-5 w-5" />
                        Tambah Sertifikat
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
                            placeholder="Cari nama, detail, atau produk..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 lg:items-center">
                        {(
                            [
                                { value: "all" as const, label: "Semua" },
                                { value: "active" as const, label: "Aktif" },
                                { value: "expired" as const, label: "Kadaluarsa" },
                            ] as const
                        ).map((f) => (
                            <button
                                key={f.value}
                                type="button"
                                onClick={() => setStatusFilter(f.value)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                    statusFilter === f.value
                                        ? "bg-blue-900 text-white shadow-md"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {f.label}
                                <span
                                    className={`ml-1.5 ${
                                        statusFilter === f.value
                                            ? "text-blue-200"
                                            : "text-slate-400"
                                    }`}
                                >
                                    ({statusCounts[f.value]})
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredCertificates.length}
                    </span>{" "}
                    sertifikat
                    {searchQuery && ` untuk "${searchQuery}"`}
                </p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <CertificateCardSkeleton key={i} />
                    ))}
                </div>
            ) : displayedCertificates.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {displayedCertificates.map((cert) => {
                        const expired = isExpired(cert.expired)
                        const productName =
                            productNameMap[cert.productId] ?? "Produk tidak diketahui"
                        const hasDoc = (cert.document?.length ?? 0) > 0
                        const isDeleting = deletingId === cert.id

                        return (
                            <article
                                key={cert.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg hover:border-slate-300/80 transition-all duration-300"
                            >
                                <div className="relative h-20 bg-gradient-to-br from-teal-600 to-emerald-700 flex items-center px-5">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-white/25">
                                        <IoRibbon className="h-6 w-6 text-white" />
                                    </div>
                                    <span
                                        className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                            expired
                                                ? "bg-red-100 text-red-700 border border-red-200"
                                                : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                        }`}
                                    >
                                        {expired ? "Kadaluarsa" : "Aktif"}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-5">
                                    <h2 className="text-lg font-bold text-slate-800 leading-snug line-clamp-2">
                                        {cert.name}
                                    </h2>

                                    <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                                        <IoTime className="h-4 w-4 shrink-0 text-slate-400" />
                                        <span>
                                            Berlaku hingga{" "}
                                            <span
                                                className={
                                                    expired
                                                        ? "font-semibold text-red-600"
                                                        : "font-medium text-slate-700"
                                                }
                                            >
                                                {formatExpired(cert.expired)}
                                            </span>
                                        </span>
                                    </div>

                                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                                        <IoCube className="h-4 w-4 shrink-0 text-slate-400" />
                                        <span className="truncate font-medium text-slate-700">
                                            {productName}
                                        </span>
                                    </div>

                                    {cert.details && (
                                        <p className="mt-3 text-sm text-slate-500 leading-relaxed line-clamp-2 flex-1">
                                            {cert.details}
                                        </p>
                                    )}

                                    {hasDoc && (
                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                                                <IoDocumentText className="h-3.5 w-3.5" />
                                                {(cert.document?.length ?? 0)} dokumen
                                                terlampir
                                            </p>
                                            {cert.document?.[0]?.path && (
                                                <CertificateDownloadButton
                                                    variant="compact"
                                                    filePath={cert.document[0].path}
                                                    certificateId={cert.id}
                                                    certificateName={cert.name}
                                                />
                                            )}
                                        </div>
                                    )}

                                    <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2">
                                        <Link
                                            href={`/dashboard/list-certificate/${cert.id}/update`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                                        >
                                            <IoCreateOutline className="h-4 w-4" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(cert)}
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
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 mb-4">
                        <IoRibbon className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700">
                        Belum ada sertifikat
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                        {searchQuery || statusFilter !== "all"
                            ? "Tidak ada sertifikat yang cocok dengan filter."
                            : "Mulai tambahkan sertifikat untuk produk factory."}
                    </p>
                    {!searchQuery && statusFilter === "all" && (
                        <Link
                            href="/dashboard/list-certificate/create"
                            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                        >
                            <IoAdd className="h-5 w-5" />
                            Tambah Sertifikat
                        </Link>
                    )}
                </div>
            )}

            {filteredCertificates.length > 0 && !loading && (
                <div className="mt-8">
                    <Pagination
                        totalItems={filteredCertificates.length}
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

export default CertificateList
