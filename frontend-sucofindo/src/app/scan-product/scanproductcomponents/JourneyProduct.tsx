"use client"

import { IoDocumentTextOutline } from "react-icons/io5"
import Link from "next/link"
import React, { useEffect, useState } from "react"
import { useTrackings } from "@/app/hooks/useTrackings"
import { useLabels } from "@/app/hooks/useLabels"
import { getImageUrl } from "@/app/lib/path"

const RETURN_STATUSES = [
    "RETURN_INITIATED",
    "RETURN_FORWARDED",
    "RETURN_COMPLETED",
    "RETURN_REJECTED",
]

function TrackCard({
    track,
}: {
    track: {
        title: string
        createdAt: string
        description: string
        status?: string
    }
}) {
    const isReturnEvent =
        track.status && RETURN_STATUSES.includes(track.status)

    const photoMatch = track.description.match(
        /Foto bukti: (uploads\/returns\/[^\s|]+)/
    )
    const photoPath = photoMatch?.[1]

    return (
        <div
            className={`rounded-lg border p-4 sm:p-5 ${
                isReturnEvent
                    ? "border-amber-200 bg-amber-50/50"
                    : "border-slate-200 bg-white"
            }`}
        >
            <h3 className="text-base font-semibold text-slate-900">
                {track.title}
            </h3>
            {isReturnEvent && (
                <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                    Return
                </span>
            )}
            <p className="mt-1 text-sm text-slate-500">
                {new Date(track.createdAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                })}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {track.description.replace(/Foto bukti: uploads\/returns\/[^\s|]+/, "").replace(/\s*\|\s*$/, "").trim() ||
                    track.description}
            </p>
            {photoPath && (
                <a
                    href={getImageUrl(photoPath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block"
                >
                    <img
                        src={getImageUrl(photoPath)}
                        alt="Foto bukti return"
                        className="max-h-40 rounded-lg border border-slate-200 object-cover"
                    />
                </a>
            )}
        </div>
    )
}

interface Props {
    labelId: string
}

const JourneyProduct: React.FC<Props> = ({ labelId }) => {
    const { fetchTrackingById } = useTrackings()
    const [trackingData, setTrackingData] = useState<any[]>([])
    const { fetchLabelById } = useLabels()
    const [label, setLabel] = useState<any | null>(null)

    useEffect(() => {
        if (!labelId) return

        const fetchData = async () => {
            const tracking = await fetchTrackingById(labelId)
            if (Array.isArray(tracking)) {
                const sorted = [...tracking].sort(
                    (a, b) =>
                        new Date(a.createdAt).getTime() -
                        new Date(b.createdAt).getTime()
                )
                setTrackingData(sorted)
            }

            const labelData = await fetchLabelById(labelId)
            if (labelData) setLabel(labelData)
        }

        fetchData()
    }, [labelId, fetchTrackingById, fetchLabelById])

    if (trackingData.length === 0) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center">
                <p className="font-medium text-red-800">
                    Data tracking tidak ditemukan
                </p>
                <p className="mt-2 text-sm text-red-700">
                    Kode &quot;{labelId}&quot; tidak dikenali. Periksa QR atau
                    kode yang Anda masukkan.
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-8 border-b border-slate-200 pb-6">
                <p className="text-sm font-medium uppercase tracking-widest text-blue-900">
                    Label produk
                </p>
                <h2 className="mt-2 font-mono text-xl font-semibold text-slate-900 sm:text-2xl">
                    {labelId}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                    Riwayat perjalanan produk yang tercatat di sistem
                </p>
            </div>

            <div className="relative border-l border-slate-300 pl-6">
                {trackingData.map((track) => (
                    <div key={track.id} className="relative mb-8 last:mb-0">
                        <div className="absolute -left-[calc(1.5rem+5px)] top-5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-900" />
                        <TrackCard track={track} />
                    </div>
                ))}
            </div>

            {label?.productId && (
                <div className="mt-10 border-t border-slate-200 pt-8">
                    <Link
                        href={`/scan-product/${label.productId}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                    >
                        <IoDocumentTextOutline
                            className="h-5 w-5"
                            aria-hidden
                        />
                        Lihat Sertifikasi Produk
                    </Link>
                </div>
            )}
        </div>
    )
}

export default JourneyProduct
