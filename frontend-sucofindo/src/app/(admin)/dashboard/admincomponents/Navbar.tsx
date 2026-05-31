"use client"

import { IoCaretDown, IoLocation } from "react-icons/io5"
import { useEffect, useState, useRef } from "react"
import { usePathname, useRouter } from "next/navigation"
import toast from "react-hot-toast"
import {
    getDashboardPageTitle,
    formatUserRoleLabel,
} from "./pageTitle"

const Navbar = () => {
    const [isDropdownMenuOpen, setIsDropdownMenuOpen] = useState(false)
    const [user, setUser] = useState<{
        name?: string
        role?: string
        subRole?: string | null
    } | null>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const pathname = usePathname()

    const pageTitle = getDashboardPageTitle(pathname)

    const handleLogout = () => {
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        localStorage.removeItem("user")

        router.push("/sign-in")
        toast.success("Logout berhasil")
    }

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (userStr) {
            setUser(JSON.parse(userStr))
        }
    }, [])

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node)
            ) {
                setIsDropdownMenuOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    return (
        <header className="sticky top-0 z-20 border-b border-blue-200/40 bg-white/70 backdrop-blur-md shadow-sm shadow-blue-900/5">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
                {/* Halaman aktif */}
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <IoLocation className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                            Sedang di halaman
                        </p>
                        <p className="truncate text-sm sm:text-base font-bold text-slate-800">
                            {pageTitle}
                        </p>
                    </div>
                </div>

                {/* User */}
                <div className="relative shrink-0" ref={dropdownRef}>
                    <button
                        type="button"
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-left transition-colors hover:bg-slate-100 sm:px-4"
                        onClick={() => setIsDropdownMenuOpen(!isDropdownMenuOpen)}
                    >
                        <div className="hidden sm:block min-w-0 text-right">
                            <p className="truncate text-sm font-semibold text-slate-800 max-w-[140px] lg:max-w-[200px]">
                                {user?.name ?? "Memuat..."}
                            </p>
                            {user?.role && (
                                <p className="truncate text-xs text-slate-500">
                                    {formatUserRoleLabel(user.role, user.subRole)}
                                </p>
                            )}
                        </div>
                        <span className="sm:hidden text-sm font-semibold text-slate-700">
                            {user?.name?.split(" ")[0] ?? "..."}
                        </span>
                        <IoCaretDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                                isDropdownMenuOpen ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    {isDropdownMenuOpen && (
                        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-30">
                            <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
                                <p className="text-sm font-semibold text-slate-800 truncate">
                                    {user?.name}
                                </p>
                                {user?.role && (
                                    <p className="text-xs text-slate-500">
                                        {formatUserRoleLabel(
                                            user.role,
                                            user.subRole
                                        )}
                                    </p>
                                )}
                            </div>
                            <ul className="py-1 text-sm text-slate-700">
                                <li>
                                    <span className="block px-4 py-2 text-xs text-slate-400">
                                        {pageTitle}
                                    </span>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="w-full px-4 py-2 text-left hover:bg-slate-50 transition-colors"
                                        onClick={handleLogout}
                                    >
                                        Logout
                                    </button>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Navbar
