"use client"

import { useState } from "react"
import { IoDownloadOutline } from "react-icons/io5"
import axios from "axios"
import { invoiceDocumentPdfFilename } from "@/app/lib/pdfFilenames"

type Props = {
    invoiceId: string
    variant?: "primary" | "compact"
    className?: string
}

export default function InvoiceExportButton({
    invoiceId,
    variant = "primary",
    className = "",
}: Props) {
    const [exporting, setExporting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleExport = async (e?: React.MouseEvent) => {
        e?.preventDefault()
        e?.stopPropagation()
        if (!invoiceId || exporting) return

        setExporting(true)
        setError(null)

        try {
            const token = localStorage.getItem("access_token")
            if (!token) {
                setError("Silakan login ulang.")
                return
            }

            const res = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/invoices/${encodeURIComponent(invoiceId)}/export`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: "blob",
                }
            )

            const blob = new Blob([res.data], { type: "application/pdf" })
            const url = window.URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = invoiceDocumentPdfFilename(invoiceId)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch {
            setError("Gagal mengunduh PDF.")
        } finally {
            setExporting(false)
        }
    }

    if (variant === "compact") {
        return (
            <div className={className}>
                <button
                    type="button"
                    onClick={handleExport}
                    disabled={exporting}
                    title="Download Invoice PDF"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50"
                >
                    <IoDownloadOutline className="h-3.5 w-3.5" />
                    {exporting ? "..." : "PDF"}
                </button>
                {error && (
                    <p className="text-xs text-red-500 mt-1">{error}</p>
                )}
            </div>
        )
    }

    return (
        <div className={className}>
            <button
                type="button"
                onClick={handleExport}
                disabled={exporting}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold shadow-md shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
                <IoDownloadOutline className="h-5 w-5" />
                {exporting ? "Mengunduh..." : "Download Invoice (PDF)"}
            </button>
            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </div>
    )
}
