"use client"

import { useCertificate } from "@/app/hooks/useCertificate"
import CertificateDownloadButton from "@/app/(admin)/dashboard/admincomponents/CertificateDownloadButton"
import { useEffect, useState } from "react"
import {
    IoDocumentAttach,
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
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-8 border-b border-slate-200 pb-6">
                <p className="text-sm font-medium uppercase tracking-widest text-blue-900">
                    Dokumen resmi
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                    Sertifikasi Produk
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                    ID produk:{" "}
                    <span className="font-mono font-medium text-slate-800">
                        {productId}
                    </span>
                </p>
            </div>

            {loading && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-44 animate-pulse rounded-lg bg-slate-100"
                        />
                    ))}
                </div>
            )}

            {error && !loading && (
                <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
                    <IoAlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden
                    />
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {!loading && !error && certifications.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {certifications.map((cert, index) => {
                        const expired = new Date(cert.expired) < new Date()
                        return (
                            <article
                                key={cert.id ?? index}
                                className="flex flex-col rounded-lg border border-slate-200 bg-white p-5"
                            >
                                <IoDocumentAttach
                                    className="h-5 w-5 text-blue-900"
                                    aria-hidden
                                />
                                <h3 className="mt-3 text-base font-semibold text-slate-900">
                                    {cert.name}
                                </h3>
                                <p className="mt-1 font-mono text-xs text-slate-500">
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
                                        className={`font-medium ${
                                            expired
                                                ? "text-red-600"
                                                : "text-slate-800"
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
                                    <div className="mt-4">
                                        <CertificateDownloadButton
                                            variant="full"
                                            filePath={cert.document[0].path}
                                            certificateId={cert.id}
                                            certificateName={cert.name}
                                        />
                                    </div>
                                )}
                            </article>
                        )
                    })}
                </div>
            )}

            {!loading && !error && certifications.length === 0 && (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                    <IoDocumentAttach
                        className="mx-auto h-8 w-8 text-slate-400"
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
