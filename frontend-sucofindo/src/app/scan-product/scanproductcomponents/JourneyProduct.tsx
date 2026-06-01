"use client"

import {
    IoDocumentTextOutline,
    IoShieldCheckmarkOutline,
    IoTimeOutline,
} from "react-icons/io5"
import Link from "next/link"
import React, { useEffect, useState } from "react"
import {
    CustomerJourney,
    useCustomerJourney,
} from "@/app/hooks/useCustomerJourney"
import { getImageUrl } from "@/app/lib/path"

const LABEL_STATUS_ID: Record<string, string> = {
    FACTORY_DONE: "Selesai di pabrik",
    WAITING_DISTRIBUTOR: "Menunggu distributor",
    DISTRIBUTOR_ACCEPTED: "Diterima distributor",
    WAITING_AGENT: "Menunggu agen",
    AGENT_ACCEPTED: "Diterima agen",
    WAITING_RETAIL: "Menunggu retail",
    RETAIL_ACCEPTED: "Diterima retail",
    ARRIVED_AT_RETAIL: "Tiba di retail",
    PURCHASED_BY_CUSTOMER: "Dibeli konsumen",
    RETURNED: "Return / defect",
}

function formatDate(value: string) {
    return new Date(value).toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
    })
}

function formatDateOnly(value: string) {
    return new Date(value).toLocaleDateString("id-ID", {
        dateStyle: "long",
    })
}

function stripReturnPhoto(desc: string) {
    return desc
        .replace(/Foto bukti: uploads\/returns\/[^\s|]+/, "")
        .replace(/\s*\|\s*$/, "")
        .trim()
}

function ProductBatchCard({ journey }: { journey: CustomerJourney }) {
    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center gap-2 text-blue-900">
                    <IoShieldCheckmarkOutline className="h-5 w-5" aria-hidden />
                    <h4 className="text-sm font-semibold uppercase tracking-wide">
                        Informasi produk
                    </h4>
                </div>
                <p className="mt-3 text-lg font-semibold text-slate-900">
                    {journey.product.name}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                    {journey.product.description}
                </p>
                <p className="mt-3 text-sm text-black">
                    <span className="font-semibold text-black">Pabrik asal:</span>{" "}
                    <span className="font-medium">{journey.product.factoryName}</span>
                </p>
                <p className="mt-1 font-mono text-xs text-slate-500">
                    {journey.labelId}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                    Status saat ini:{" "}
                    <span className="font-medium text-slate-800">
                        {LABEL_STATUS_ID[journey.currentStatus] ??
                            journey.currentStatus}
                    </span>
                </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="flex items-center gap-2 text-blue-900">
                    <IoTimeOutline className="h-5 w-5" aria-hidden />
                    <h4 className="text-sm font-semibold uppercase tracking-wide">
                        Batch & masa berlaku
                    </h4>
                </div>
                {journey.batch ? (
                    <dl className="mt-3 space-y-2 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-600">Nomor batch</dt>
                            <dd className="font-semibold text-slate-900">
                                {journey.batch.batchNumber}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-600">Diproduksi</dt>
                            <dd className="font-medium text-slate-900">
                                {formatDateOnly(journey.batch.productionDate)}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4">
                            <dt className="text-slate-600">Expired</dt>
                            <dd className="font-medium text-slate-900">
                                {formatDateOnly(journey.batch.expiredDate)}
                            </dd>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-slate-200 pt-2">
                            <dt className="text-slate-600">Invoice batch</dt>
                            <dd className="font-mono text-xs text-slate-800">
                                {journey.batch.invoiceId}
                            </dd>
                        </div>
                        {journey.qc && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-600">Hasil QC pabrik</dt>
                                <dd
                                    className={`font-semibold ${
                                        journey.qc.result === "PASSED"
                                            ? "text-emerald-700"
                                            : "text-red-700"
                                    }`}
                                >
                                    {journey.qc.result === "PASSED"
                                        ? "Lolos QC"
                                        : "Tidak lolos QC"}
                                </dd>
                            </div>
                        )}
                    </dl>
                ) : (
                    <p className="mt-3 text-sm text-slate-600">
                        Data batch/QC belum tercatat untuk label ini.
                    </p>
                )}
            </div>
        </div>
    )
}

function TimelineCard({
    item,
    index,
}: {
    item: CustomerJourney["timeline"][0]
    index: number
}) {
    const photoMatch = item.conditionNote.match(
        /Foto bukti: (uploads\/returns\/[^\s|]+)/
    )
    const photoPath = photoMatch?.[1]
    const conditionText = stripReturnPhoto(item.conditionNote)

    return (
        <div className="relative pb-10 last:pb-0">
            <div className="absolute -left-[calc(1.5rem+6px)] top-1 flex h-3 w-3 items-center justify-center rounded-full border-2 border-white bg-blue-900 ring-4 ring-blue-100">
                <span className="sr-only">Tahap {index + 1}</span>
            </div>
            <div
                className={`rounded-xl border p-5 ${
                    item.isReturnEvent
                        ? "border-amber-200 bg-amber-50/60"
                        : "border-slate-200 bg-white"
                }`}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
                        {item.stageLabel}
                    </span>
                    {item.isReturnEvent && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                            Return
                        </span>
                    )}
                </div>
                <h4 className="mt-2 text-base font-semibold text-slate-900">
                    {item.title}
                </h4>
                <p className="mt-1 text-sm text-slate-700">
                    {formatDate(item.occurredAt)}
                </p>

                <div className="mt-4 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-black">
                    <p className="text-black">
                        <span className="font-semibold text-black">Lewat:</span>{" "}
                        <span className="font-medium text-black">
                            {item.companyName}
                        </span>{" "}
                        <span className="text-slate-700">({item.companyType})</span>
                    </p>
                    {item.handlerName && (
                        <p className="text-black">
                            <span className="font-semibold text-black">PIC:</span>{" "}
                            <span className="font-medium text-black">
                                {item.handlerName}
                            </span>
                        </p>
                    )}
                    <p className="text-black">
                        <span className="font-semibold text-black">
                            Kondisi / catatan diterima:
                        </span>{" "}
                        <span className="font-medium text-black">
                            {conditionText || "—"}
                        </span>
                    </p>
                </div>

                {item.description &&
                    stripReturnPhoto(item.description) !== conditionText && (
                        <p className="mt-3 text-sm leading-relaxed text-black">
                            {stripReturnPhoto(item.description)}
                        </p>
                    )}

                {photoPath && (
                    <a
                        href={getImageUrl(photoPath)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block"
                    >
                        <img
                            src={getImageUrl(photoPath)}
                            alt="Foto bukti"
                            className="max-h-40 rounded-lg border border-slate-200 object-cover"
                        />
                    </a>
                )}
            </div>
        </div>
    )
}

interface Props {
    labelId: string
}

const JourneyProduct: React.FC<Props> = ({ labelId }) => {
    const { fetchJourney, loading, error } = useCustomerJourney()
    const [journey, setJourney] = useState<CustomerJourney | null>(null)

    useEffect(() => {
        if (!labelId) return
        fetchJourney(labelId).then((data) => setJourney(data))
    }, [labelId, fetchJourney])

    if (loading && !journey) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Memuat riwayat perjalanan produk...
            </div>
        )
    }

    if (error || !journey) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center">
                <p className="font-medium text-red-800">
                    {error ?? "Data tidak ditemukan"}
                </p>
                <p className="mt-2 text-sm text-red-700">
                    Kode &quot;{labelId}&quot; tidak dikenali atau belum terdaftar
                    di ChainTrack. Periksa kembali QR pada label produk.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <ProductBatchCard journey={journey} />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="mb-8 border-b border-slate-200 pb-6">
                    <p className="text-sm font-medium uppercase tracking-widest text-blue-900">
                        Journey timeline
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                        Riwayat perjalanan produk
                    </h2>
                    <p className="mt-2 text-sm text-slate-700">
                        Diproduksi kapan, lewat siapa, kapan sampai — beserta kondisi
                        di setiap tahap yang tercatat di blockchain ChainTrack.
                    </p>
                </div>

                {journey.timeline.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        Belum ada riwayat perjalanan tercatat.
                    </p>
                ) : (
                    <div className="relative border-l-2 border-blue-200 pl-8">
                        {journey.timeline.map((item, index) => (
                            <TimelineCard
                                key={item.id}
                                item={item}
                                index={index}
                            />
                        ))}
                    </div>
                )}

                <div className="mt-10 border-t border-slate-200 pt-8">
                    <Link
                        href={`/scan-product/${journey.product.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                    >
                        <IoDocumentTextOutline className="h-5 w-5" aria-hidden />
                        Lihat sertifikasi produk
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default JourneyProduct
