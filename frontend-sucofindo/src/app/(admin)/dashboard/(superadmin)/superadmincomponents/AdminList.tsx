"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
    IoAdd,
    IoCreateOutline,
    IoMail,
    IoPerson,
    IoSearch,
    IoTrashOutline,
    IoConstruct,
    IoCar,
    IoStorefront,
    IoBusiness,
} from "react-icons/io5"
import SuccessModal from "../../admincomponents/SuccessPopUpModal"
import Pagination from "../../admincomponents/Pagination"
import { User } from "@/app/type/types"
import { useUser } from "@/app/hooks/useUser"
import { useCompany } from "@/app/hooks/useCompany"
import { useAuth } from "@/app/(admin)/dashboard/admincomponents/AuthProvider"

function isCurrentUser(targetId: string, currentId?: string | null): boolean {
    if (!currentId) return false
    return String(targetId) === String(currentId)
}

const ROLE_FILTERS = [
    { value: "all", label: "Semua" },
    { value: "FACTORY", label: "Factory" },
    { value: "DISTRIBUTOR", label: "Distributor" },
    { value: "AGENT", label: "Agen" },
    { value: "RETAIL", label: "Retail" },
] as const

const ROLE_STYLE: Record<
    string,
    {
        label: string
        icon: React.ComponentType<{ className?: string }>
        gradient: string
        badge: string
    }
> = {
    FACTORY: {
        label: "Factory",
        icon: IoConstruct,
        gradient: "from-violet-600 to-indigo-700",
        badge: "bg-violet-100 text-violet-800 border-violet-200",
    },
    DISTRIBUTOR: {
        label: "Distributor",
        icon: IoCar,
        gradient: "from-blue-600 to-cyan-700",
        badge: "bg-blue-100 text-blue-800 border-blue-200",
    },
    AGENT: {
        label: "Agen",
        icon: IoStorefront,
        gradient: "from-amber-500 to-orange-600",
        badge: "bg-amber-100 text-amber-800 border-amber-200",
    },
    RETAIL: {
        label: "Retail",
        icon: IoStorefront,
        gradient: "from-emerald-600 to-teal-700",
        badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    },
    SUPERADMIN: {
        label: "Super Admin",
        icon: IoPerson,
        gradient: "from-slate-700 to-slate-900",
        badge: "bg-slate-100 text-slate-800 border-slate-200",
    },
}

function getRoleStyle(role: string) {
    return (
        ROLE_STYLE[role] ?? {
            label: role,
            icon: IoBusiness,
            gradient: "from-slate-600 to-slate-700",
            badge: "bg-slate-100 text-slate-700 border-slate-200",
        }
    )
}

function formatSubRole(subRole?: string | null) {
    if (!subRole) return null
    return subRole.replace(/_/g, " ")
}

function AdminCardSkeleton() {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
            <div className="h-20 bg-slate-200" />
            <div className="p-5 space-y-3">
                <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="flex gap-2 pt-2">
                    <div className="h-10 bg-slate-100 rounded-xl flex-1" />
                    <div className="h-10 bg-slate-100 rounded-xl w-24" />
                </div>
            </div>
        </div>
    )
}

const AdminList = () => {
    const { users, fetchUsersAdmin, deleteUser, loading } = useUser()
    const { companies, fetchCompanies } = useCompany()
    const { user: currentUser } = useAuth()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(9)
    const [selectedRole, setSelectedRole] = useState<string>("all")
    const [searchQuery, setSearchQuery] = useState("")
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        fetchUsersAdmin()
        fetchCompanies()
    }, [fetchUsersAdmin, fetchCompanies])

    const companyNameMap = useMemo(() => {
        const map: Record<string, string> = {}
        companies.forEach((c) => {
            map[c.id] = c.name
        })
        return map
    }, [companies])

    const filteredUsers = useMemo(() => {
        return users.filter((user: User) => {
            const q = searchQuery.toLowerCase()
            const companyName =
                companyNameMap[user.companyId]?.toLowerCase() ?? ""
            const matchSearch =
                user.name?.toLowerCase().includes(q) ||
                user.email?.toLowerCase().includes(q) ||
                companyName.includes(q)

            const matchRole =
                selectedRole === "all" || user.role === selectedRole

            return matchSearch && matchRole
        })
    }, [users, searchQuery, selectedRole, companyNameMap])

    const displayedUsers = filteredUsers.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const roleCounts = useMemo(() => {
        const counts: Record<string, number> = { all: users.length }
        users.forEach((u) => {
            counts[u.role] = (counts[u.role] ?? 0) + 1
        })
        return counts
    }, [users])

    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, selectedRole])

    const handleDelete = async (user: User) => {
        if (isCurrentUser(user.id, currentUser?.id)) {
            setSuccessMessage("Anda tidak dapat menghapus akun sendiri.")
            setShowSuccess(true)
            return
        }

        const ok = window.confirm(
            `Hapus admin "${user.name}"? Tindakan ini tidak dapat dibatalkan.`
        )
        if (!ok) return

        try {
            setDeletingId(user.id)
            await deleteUser(user.id)
            setSuccessMessage(`"${user.name}" berhasil dihapus.`)
            setShowSuccess(true)
            await fetchUsersAdmin()
        } catch (error: any) {
            setSuccessMessage(
                error?.response?.data?.message || "Gagal menghapus admin."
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
                            Daftar Admin
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base">
                            Kelola akun admin perusahaan di rantai pasok
                            ChainTrack.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/list-admin/create"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-950 text-sm font-bold shadow-lg hover:bg-blue-50 transition-colors shrink-0"
                    >
                        <IoAdd className="h-5 w-5" />
                        Tambah Admin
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
                            placeholder="Cari nama, email, atau company..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 lg:items-center">
                        {ROLE_FILTERS.map((f) => (
                            <button
                                key={f.value}
                                type="button"
                                onClick={() => setSelectedRole(f.value)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                    selectedRole === f.value
                                        ? "bg-blue-900 text-white shadow-md"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {f.label}
                                {roleCounts[f.value] !== undefined && (
                                    <span
                                        className={`ml-1.5 ${
                                            selectedRole === f.value
                                                ? "text-blue-200"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        ({roleCounts[f.value]})
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredUsers.length}
                    </span>{" "}
                    admin
                    {searchQuery && ` untuk "${searchQuery}"`}
                </p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <AdminCardSkeleton key={i} />
                    ))}
                </div>
            ) : displayedUsers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {displayedUsers.map((user) => {
                        const style = getRoleStyle(user.role)
                        const subRoleLabel = formatSubRole(user.subRole)
                        const companyName =
                            companyNameMap[user.companyId] ?? "—"
                        const isDeleting = deletingId === user.id
                        const isSelf = isCurrentUser(user.id, currentUser?.id)

                        return (
                            <article
                                key={user.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg hover:border-slate-300/80 transition-all duration-300"
                            >
                                <div
                                    className={`relative h-20 bg-gradient-to-br ${style.gradient} flex items-center px-5`}
                                >
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm ring-2 ring-white/30 text-white font-bold text-lg">
                                        {user.name?.charAt(0)?.toUpperCase() ??
                                            "?"}
                                    </div>
                                    <span
                                        className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${style.badge}`}
                                    >
                                        {style.label}
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col p-5">
                                    <h2 className="text-lg font-bold text-slate-800 leading-snug line-clamp-1">
                                        {user.name}
                                    </h2>

                                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                                        <IoMail className="h-4 w-4 shrink-0 text-slate-400" />
                                        <span className="truncate">{user.email}</span>
                                    </div>

                                    <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                                        <IoBusiness className="h-4 w-4 shrink-0 text-slate-400" />
                                        <span className="truncate font-medium text-slate-700">
                                            {companyName}
                                        </span>
                                    </div>

                                    {subRoleLabel && (
                                        <p className="mt-3 inline-flex self-start items-center gap-1 rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                                            <IoPerson className="h-3 w-3" />
                                            {subRoleLabel}
                                        </p>
                                    )}

                                    <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2">
                                        <Link
                                            href={`/dashboard/list-admin/${user.id}/update`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                                        >
                                            <IoCreateOutline className="h-4 w-4" />
                                            Edit
                                        </Link>
                                        {isSelf ? (
                                            <span
                                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-500"
                                                title="Akun yang sedang login tidak dapat dihapus"
                                            >
                                                Akun Anda
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(user)}
                                                disabled={isDeleting}
                                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-sm font-semibold text-red-600 border border-red-100 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <IoTrashOutline className="h-4 w-4" />
                                                {isDeleting ? "..." : "Hapus"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 px-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 mb-4">
                        <IoPerson className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700">
                        Belum ada admin
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                        {searchQuery || selectedRole !== "all"
                            ? "Tidak ada admin yang cocok dengan filter."
                            : "Mulai tambahkan admin untuk perusahaan di rantai pasok."}
                    </p>
                    {!searchQuery && selectedRole === "all" && (
                        <Link
                            href="/dashboard/list-admin/create"
                            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                        >
                            <IoAdd className="h-5 w-5" />
                            Tambah Admin
                        </Link>
                    )}
                </div>
            )}

            {filteredUsers.length > 0 && !loading && (
                <div className="mt-8">
                    <Pagination
                        totalItems={filteredUsers.length}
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

export default AdminList
