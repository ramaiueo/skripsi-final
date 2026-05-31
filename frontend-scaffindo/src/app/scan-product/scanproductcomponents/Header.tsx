"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { IoArrowBack } from "react-icons/io5"
import Path from "./Path"

const Header = () => {
    const router = useRouter()
    const [backLabel, setBackLabel] = useState("Kembali")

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
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
                type="button"
                onClick={handleBack}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-900 shadow-sm transition-all hover:border-blue-200 hover:bg-blue-50 hover:shadow-md"
            >
                <IoArrowBack className="h-4 w-4" aria-hidden />
                {backLabel}
            </button>
            <div className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2.5 shadow-sm backdrop-blur-sm">
                <Path />
            </div>
        </div>
    )
}

export default Header
