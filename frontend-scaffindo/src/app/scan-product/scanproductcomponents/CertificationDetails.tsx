"use client"

import { useCertificate } from "@/app/hooks/useCertificate"
import { getPDFUrl } from "@/app/lib/path"
import { useEffect, useState } from "react"
import {
    IoDocumentAttach,
    IoDownloadOutline,
    IoShieldCheckmark,
    IoAlertCircle,
} from "react-icons/io5"

type Props = { productId: string }

export default function CertificationDetails({ productId }: Props) {
    const { fetchCertificateByProductId, certificate, fetchCertificateById } =
        useCertificate()
    const [certifications, setCertifications] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!productId) return

        const fetchData = async () => {
            setLoading(true)
            setError(null)
            try {
                const data = await fetchCertificateByProductId(productId)
                setCertifications(data || [])
            } catch (err: unknown) {
                const message =
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat sertifikasi"
                setError(message)
                setCertifications([])
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [productId, fetchCertificateByProductId])

    useEffect(() => {
        if (certificate?.id) fetchCertificateById(certificate.id)
    }, [certificate?.id, fetchCertificateById])

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-8">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800">
                        <IoShieldCheckmark
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden
                        />
                        Dokumen resmi
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                        Sertifikasi Produk
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        ID produk:{" "}
                        <span className="font-mono font-medium text-slate-700">
                            {productId}
                        </span>
                    </p>
                </div>
            </div>

            {loading && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-48 animate-pulse rounded-2xl bg-slate-100"
                        />
                    ))}
                </div>
            )}

            {error && !loading && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
                    <IoAlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {!loading && !error && certifications.length > 0 && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {certifications.map((cert, index) => {
                        const expired = new Date(cert.expired) < new Date()
                        return (
                            <article
                                key={cert.id ?? index}
                                className="flex flex-col rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 p-5 shadow-sm transition-all hover:border-blue-200/60 hover:shadow-md"
                            >
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-800">
                                    <IoDocumentAttach className="h-5 w-5" aria-hidden />
                                </div>
                                <h3 className="text-lg font-bold text-blue-950">
                                    {cert.name}
                                </h3>
                                <p className="mt-1 font-mono text-xs text-slate-400">
                                    {cert.id}
                                </p>
                                {cert.details && (
                                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                                        {cert.details}
                                    </p>
                                )}
                                <p className="mt-4 text-sm">
                                    <span className="text-slate-500">
                                        Berlaku hingga:{" "}
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            expired
                                                ? "text-red-600"
                                                : "text-emerald-700"
                                        }`}
                                    >
                                        {new Date(cert.expired).toLocaleDateString(
                                            "id-ID",
                                            {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                            }
                                        )}
                                    </span>
                                </p>
                                {cert?.document?.[0]?.path && (
                                    <a
                                        href={getPDFUrl(cert.document[0].path)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                                    >
                                        <IoDownloadOutline
                                            className="h-4 w-4"
                                            aria-hidden
                                        />
                                        Unduh dokumen
                                    </a>
                                )}
                            </article>
                        )
                    })}
                </div>
            )}

            {!loading && !error && certifications.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                    <IoDocumentAttach
                        className="mx-auto h-10 w-10 text-slate-300"
                        aria-hidden
                    />
                    <p className="mt-3 font-medium text-slate-700">
                        Belum ada sertifikasi untuk produk ini
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Dokumen akan tampil setelah terdaftar di sistem.
                    </p>
                </div>
            )}
        </div>
    )
}
