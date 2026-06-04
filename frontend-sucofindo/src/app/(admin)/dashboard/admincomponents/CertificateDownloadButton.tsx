"use client"

import { useState } from "react"
import { IoDownloadOutline } from "react-icons/io5"
import { downloadCertificatePdf } from "@/app/lib/downloadCertificatePdf"

type Props = {
    filePath: string
    certificateId: string
    certificateName?: string
    variant?: "primary" | "compact" | "full"
    className?: string
}

export default function CertificateDownloadButton({
    filePath,
    certificateId,
    certificateName,
    variant = "primary",
    className = "",
}: Props) {
    const [downloading, setDownloading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleDownload = async (e?: React.MouseEvent) => {
        e?.preventDefault()
        e?.stopPropagation()
        if (!filePath || downloading) return

        setDownloading(true)
        setError(null)

        try {
            await downloadCertificatePdf({
                filePath,
                certificateId,
                certificateName,
            })
        } catch {
            setError("Gagal mengunduh PDF sertifikat.")
        } finally {
            setDownloading(false)
        }
    }

    if (variant === "full") {
        return (
            <div className={className}>
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-blue-900 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                    <IoDownloadOutline className="h-4 w-4" aria-hidden />
                    {downloading ? "Mengunduh..." : "Unduh dokumen"}
                </button>
                {error && (
                    <p className="mt-2 text-xs text-red-600 text-center">{error}</p>
                )}
            </div>
        )
    }

    if (variant === "compact") {
        return (
            <div className={className}>
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={downloading}
                    title="Unduh PDF sertifikat"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 hover:bg-teal-600 hover:text-white transition-colors disabled:opacity-50"
                >
                    <IoDownloadOutline className="h-3.5 w-3.5" />
                    {downloading ? "..." : "PDF"}
                </button>
                {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
        )
    }

    return (
        <div className={className}>
            <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-5 py-2.5 text-sm font-medium text-teal-900 hover:bg-teal-100 disabled:opacity-60"
            >
                <IoDownloadOutline className="h-4 w-4" />
                {downloading ? "Mengunduh..." : "Unduh PDF sertifikat"}
            </button>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
        </div>
    )
}
