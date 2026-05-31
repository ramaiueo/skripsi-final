"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import {
    IoCreateOutline,
    IoTrashOutline,
    IoAddCircle,
    IoPersonOutline,
} from "react-icons/io5"
import SuccessModal from "./SuccessPopUpModal"
import SearchProducts from "./SearchProducts"
import Pagination from "./Pagination"
import { useParams } from "next/navigation"
import { useUser } from "@/app/hooks/useUser"
import { useAuth } from "@/app/(admin)/dashboard/admincomponents/AuthProvider"
import { formatUserRoleLabel } from "./pageTitle"

function isCurrentUser(targetId: string, currentId?: string | null): boolean {
    if (!currentId) return false
    return String(targetId) === String(currentId)
}

const ROLE_LABELS: Record<string, string> = {
    FACTORY: "Factory",
    DISTRIBUTOR: "Distributor",
    AGENT: "Agent",
    RETAIL: "Retail",
}

const UserLists = () => {
    const params = useParams()
    const role = params.role as string
    const { users, fetchUsers, deleteUser } = useUser()
    const { user: currentUser } = useAuth()
    const [companyId, setCompanyId] = useState<string | null>(null)
    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(10)
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        if (role) fetchUsers(role)
    }, [role, fetchUsers])

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (userStr) {
            const loggedInUser = JSON.parse(userStr)
            if (loggedInUser?.companyId) {
                setCompanyId(loggedInUser.companyId)
            }
        }
    }, [])

    const filteredUsers = useMemo(() => {
        return users.filter(
            (user) =>
                user.companyId === companyId &&
                (user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    user.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (user.subRole &&
                        user.subRole
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase())))
        )
    }, [users, searchQuery, companyId])

    const displayedUsers = useMemo(() => {
        return filteredUsers.slice(
            (currentPage - 1) * itemsPerPage,
            currentPage * itemsPerPage
        )
    }, [filteredUsers, currentPage, itemsPerPage])

    const handleDelete = async (id: string) => {
        if (isCurrentUser(id, currentUser?.id)) {
            setSuccessMessage("Anda tidak dapat menghapus akun sendiri.")
            setShowSuccess(true)
            return
        }
        try {
            await deleteUser(id)
            setSuccessMessage("User berhasil dihapus")
            setShowSuccess(true)
            await fetchUsers(role)
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } }
            setSuccessMessage(
                err?.response?.data?.message || "Gagal menghapus user"
            )
            setShowSuccess(true)
        }
    }

    const handleSearch = (query: string) => {
        setSearchQuery(query)
        setCurrentPage(1)
    }

    const roleTitle = ROLE_LABELS[role] ?? role

    return (
        <div className="mx-auto max-w-6xl space-y-5 pb-10 text-slate-800">
            <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-900 px-6 py-6 shadow-lg">
                <h1 className="text-xl font-bold text-white sm:text-2xl">
                    Manage User — {roleTitle}
                </h1>
                <p className="mt-1 text-sm text-blue-100/80">
                    Kelola pengguna perusahaan Anda
                </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex-1">
                    <SearchProducts
                        placeholder="Cari nama, email, atau sub role…"
                        onSearch={handleSearch}
                    />
                </div>
                <Link
                    href={`/dashboard/manage-user/${role}/create`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-blue-800"
                >
                    <IoAddCircle className="h-5 w-5" aria-hidden />
                    Tambah User
                </Link>
            </div>

            {displayedUsers.length > 0 ? (
                <div className="space-y-3">
                    {displayedUsers.map((user) => {
                        const isSelf = isCurrentUser(user.id, currentUser?.id)
                        return (
                        <div
                            key={user.id}
                            className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex min-w-0 items-start gap-3">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-800">
                                    <IoPersonOutline
                                        className="h-5 w-5"
                                        aria-hidden
                                    />
                                </span>
                                <div className="min-w-0">
                                    <p className="font-semibold text-slate-900">
                                        {user.name}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                        {user.email}
                                    </p>
                                    <p className="mt-1 text-xs font-medium text-slate-500">
                                        {formatUserRoleLabel(
                                            user.role,
                                            user.subRole
                                        )}
                                    </p>
                                </div>
                            </div>
                            <div className="flex shrink-0 gap-2 sm:pl-4">
                                <Link
                                    href={`/dashboard/manage-user/${role}/${user.id}/update`}
                                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-600"
                                    aria-label={`Edit ${user.name}`}
                                >
                                    <IoCreateOutline className="h-4 w-4" />
                                    Edit
                                </Link>
                                {isSelf ? (
                                    <span
                                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-500"
                                        title="Akun yang sedang login tidak dapat dihapus"
                                    >
                                        Akun Anda
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(user.id)}
                                        className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
                                        aria-label={`Hapus ${user.name}`}
                                    >
                                        <IoTrashOutline className="h-4 w-4" />
                                        Hapus
                                    </button>
                                )}
                            </div>
                        </div>
                    )})}
                </div>
            ) : (
                <p className="rounded-2xl border border-dashed border-slate-300 bg-white/80 py-12 text-center text-sm font-medium text-slate-600">
                    {searchQuery
                        ? "Tidak ada user yang cocok dengan pencarian."
                        : "Belum ada user."}
                </p>
            )}

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Berhasil"
                message={successMessage}
            />

            {filteredUsers.length > 0 && (
                <Pagination
                    totalItems={filteredUsers.length}
                    itemsPerPage={itemsPerPage}
                    currentPage={currentPage}
                    onPageChange={(page) => setCurrentPage(page)}
                    onItemsPerPageChange={(items) => {
                        setItemsPerPage(items)
                        setCurrentPage(1)
                    }}
                />
            )}
        </div>
    )
}

export default UserLists
