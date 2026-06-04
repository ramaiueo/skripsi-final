"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
    IoCheckmarkCircle,
    IoCloseCircle,
    IoDocumentTextOutline,
    IoRibbon,
} from "react-icons/io5"
import {
    CertificateVerification as CertVerifyData,
    useCertificateVerify,
} from "@/app/hooks/useCertificateVerify"
import CertificateDownloadButton from "@/app/(admin)/dashboard/admincomponents/CertificateDownloadButton"

function formatDateId(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    })
}

interface Props {
    certificateId: string
}

export default function CertificateVerification({ certificateId }: Props) {
    const { fetchVerification, loading, error } = useCertificateVerify()
    const [data, setData] = useState<CertVerifyData | null>(null)

    useEffect(() => {
        if (!certificateId) return
        fetchVerification(certificateId).then(setData)
    }, [certificateId, fetchVerification])

    if (loading && !data) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Memverifikasi sertifikat...
            </div>
        )
    }

    if (error || !data) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center">
                <p className="font-medium text-red-800">
                    {error ?? "Sertifikat tidak ditemukan"}
                </p>
                <p className="mt-2 text-sm text-red-700">
                    Kode &quot;{certificateId}&quot; tidak terdaftar sebagai
                    sertifikat ChainTrack. Untuk pelacakan produk, gunakan QR
                    pada label kemasan.
                </p>
            </div>
        )
    }

    const docPath = data.document?.[0]?.path

    return (
        <div className="space-y-6">
            <div
                className={`rounded-xl border p-6 sm:p-8 ${
                    data.isExpired
                        ? "border-amber-200 bg-amber-50/80"
                        : "border-emerald-200 bg-emerald-50/80"
                }`}
            >
                <div className="flex items-start gap-3">
                    {data.isExpired ? (
                        <IoCloseCircle
                            className="h-8 w-8 shrink-0 text-amber-600"
                            aria-hidden
                        />
                    ) : (
                        <IoCheckmarkCircle
                            className="h-8 w-8 shrink-0 text-emerald-600"
                            aria-hidden
                        />
                    )}
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-slate-600">
                            Verifikasi ChainTrack
                        </p>
                        <h2 className="mt-1 text-2xl font-bold text-slate-900">
                            {data.isExpired
                                ? "Sertifikat kedaluwarsa"
                                : "Sertifikat terverifikasi"}
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            {data.isExpired
                                ? "Dokumen ini terdaftar di sistem, namun masa berlakunya telah habis."
                                : "Sertifikat ini terdaftar resmi di database ChainTrack."}
                        </p>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2 text-teal-800 mb-4">
                    <IoRibbon className="h-5 w-5" aria-hidden />
                    <h3 className="text-lg font-semibold">{data.name}</h3>
                </div>
                <dl className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                        <dt className="text-slate-500">Nomor sertifikat</dt>
                        <dd className="font-mono text-xs text-teal-800 text-right">
                            {data.id}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                        <dt className="text-slate-500">Produk</dt>
                        <dd className="font-medium text-slate-900 text-right">
                            {data.product.name}
                        </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-100 pb-3">
                        <dt className="text-slate-500">Berlaku hingga</dt>
                        <dd
                            className={`font-medium text-right ${
                                data.isExpired
                                    ? "text-amber-700"
                                    : "text-slate-900"
                            }`}
                        >
                            {formatDateId(data.expired)}
                        </dd>
                    </div>
                    {data.details && (
                        <div className="pt-1">
                            <dt className="text-slate-500 mb-1">Keterangan</dt>
                            <dd className="text-slate-700 leading-relaxed">
                                {data.details}
                            </dd>
                        </div>
                    )}
                </dl>

                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                    {docPath && (
                        <CertificateDownloadButton
                            filePath={docPath}
                            certificateId={data.id}
                            certificateName={data.name}
                        />
                    )}
                    <Link
                        href={`/scan-product/${data.product.id}`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
                    >
                        <IoDocumentTextOutline className="h-5 w-5" />
                        Semua sertifikasi produk
                    </Link>
                </div>
            </div>
        </div>
    )
}
