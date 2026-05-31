"use client"

import { IoCheckmarkCircle, IoDocumentTextOutline } from "react-icons/io5"
import { motion, Variants } from "framer-motion"
import Link from "next/link"
import React, { useEffect, useState } from "react"
import { useTrackings } from "@/app/hooks/useTrackings"
import { useLabels } from "@/app/hooks/useLabels"

const leftVariants: Variants = {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

const rightVariants: Variants = {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: "easeOut" } },
}

function TrackCard({ track }: { track: { title: string; createdAt: string; description: string } }) {
    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md shadow-slate-200/40 transition-shadow hover:shadow-lg">
            <h3 className="text-lg font-bold text-blue-950">{track.title}</h3>
            <p className="mt-1 text-sm text-slate-500">
                {new Date(track.createdAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                })}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {track.description}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
                <IoCheckmarkCircle className="h-4 w-4" aria-hidden />
                Terverifikasi · Blockchain
            </div>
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
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
                <p className="font-semibold text-red-800">
                    Data tracking tidak ditemukan
                </p>
                <p className="mt-2 text-sm text-red-600/90">
                    Kode &quot;{labelId}&quot; tidak dikenali. Periksa QR atau
                    kode yang Anda masukkan.
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-200/40 backdrop-blur-sm sm:p-8">
            <div className="mb-10 text-center">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                    Label produk
                </p>
                <h2 className="mt-2 font-mono text-2xl font-bold text-slate-900 sm:text-3xl">
                    {labelId}
                </h2>
                <p className="mt-2 text-slate-600">
                    Dilacak secara transparan menggunakan teknologi blockchain
                </p>
                <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-semibold text-emerald-800">
                    <IoCheckmarkCircle className="h-4 w-4" aria-hidden />
                    100% Verified on Blockchain
                </span>
            </div>

            <div className="relative md:hidden">
                <div className="absolute left-[1.15rem] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500 via-cyan-400 to-blue-600" />
                {trackingData.map((track) => (
                    <motion.div
                        key={track.id}
                        className="relative mb-10 flex last:mb-0"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={leftVariants}
                    >
                        <div className="relative z-10 flex w-9 shrink-0 justify-center">
                            <div className="h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow ring-4 ring-blue-100" />
                        </div>
                        <div className="ml-4 min-w-0 flex-1 pb-2">
                            <TrackCard track={track} />
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="relative hidden md:grid md:grid-cols-9 md:gap-y-14">
                <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-gradient-to-b from-blue-500 via-cyan-400 to-blue-600" />
                {trackingData.map((track, index) => {
                    const isLeft = index % 2 === 0
                    return (
                        <div key={track.id} className="contents">
                            {isLeft ? (
                                <motion.div
                                    className="col-span-4 pr-8"
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.2 }}
                                    variants={leftVariants}
                                >
                                    <TrackCard track={track} />
                                </motion.div>
                            ) : (
                                <div className="col-span-4" />
                            )}
                            <div className="col-span-1 flex justify-center">
                                <div className="relative z-10 mt-6 h-4 w-4 rounded-full border-2 border-white bg-blue-600 shadow ring-4 ring-blue-100" />
                            </div>
                            {!isLeft ? (
                                <motion.div
                                    className="col-span-4 pl-8"
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.2 }}
                                    variants={rightVariants}
                                >
                                    <TrackCard track={track} />
                                </motion.div>
                            ) : (
                                <div className="col-span-4" />
                            )}
                        </div>
                    )
                })}
            </div>

            {label?.productId && (
                <div className="mt-12 flex justify-center border-t border-slate-100 pt-10">
                    <Link
                        href={`/scan-product/${label.productId}`}
                        className="inline-flex items-center gap-2.5 rounded-full bg-blue-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/25 transition-all hover:-translate-y-0.5 hover:bg-blue-800 hover:shadow-xl"
                    >
                        <IoDocumentTextOutline className="h-5 w-5" aria-hidden />
                        Lihat Sertifikasi Produk
                    </Link>
                </div>
            )}
        </div>
    )
}

export default JourneyProduct
