"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { IoArrowBack } from "react-icons/io5"
import Path from "./Path"

const Header = ({ className = "" }: { className?: string }) => {
    const router = useRouter()
    const pathname = usePathname()
    const [backLabel, setBackLabel] = useState("Kembali")
    const showBreadcrumb = pathname !== "/scan-product"

    useEffect(() => {
        if (typeof window !== "undefined") {
            setBackLabel(
                window.history.length > 1 ? "Halaman sebelumnya" : "Beranda"
            )
        }
    }, [])

    const handleBack = () => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            router.back()
        } else {
            router.push("/")
        }
    }

    return (
        <div
            className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}
        >
            <button
                type="button"
                onClick={handleBack}
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-blue-900 transition-colors hover:bg-slate-50"
            >
                <IoArrowBack className="h-4 w-4" aria-hidden />
                {backLabel}
            </button>
            {showBreadcrumb && <Path />}
        </div>
    )
}

export default Header
