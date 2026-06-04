"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    IoArrowBack,
    IoCheckmarkCircle,
    IoCopyOutline,
    IoCubeOutline,
    IoQrCodeOutline,
    IoShieldCheckmarkOutline,
    IoTimeOutline,
} from "react-icons/io5";
import QRCode from "qrcode";
import {
    CustomerJourney,
    useCustomerJourney,
} from "@/app/hooks/useCustomerJourney";
import { useProduct } from "@/app/hooks/useProduct";
import { getImageUrl } from "@/app/lib/path";
import {
    invoiceStatusClass,
    invoiceStatusLabel,
} from "@/app/lib/invoiceStatus";
import { Product } from "@/app/type/types";

type Props = {
    labelId: string;
};

function formatDate(value: string) {
    return new Date(value).toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
    });
}

function formatDateOnly(value: string) {
    return new Date(value).toLocaleDateString("id-ID", {
        dateStyle: "long",
    });
}

function stripReturnPhoto(desc: string) {
    return desc
        .replace(/Foto bukti: uploads\/returns\/[^\s|]+/, "")
        .replace(/\s*\|\s*$/, "")
        .trim();
}

function getProductImageSrc(product: Product | null) {
    const meta = product?.image?.[product.image.length - 1];
    return meta?.path ? getImageUrl(meta.path) : "/placeholder.png";
}

function parseLabelUnitCode(labelId: string) {
    const seq = labelId.split("-").pop() ?? labelId;
    return `#${seq}`;
}

function LabelQrPanel({ labelId }: { labelId: string }) {
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const unitCode = parseLabelUnitCode(labelId);

    useEffect(() => {
        let cancelled = false;
        QRCode.toDataURL(labelId, {
            errorCorrectionLevel: "M",
            margin: 2,
            width: 200,
        }).then((url) => {
            if (!cancelled) setQrDataUrl(url);
        });
        return () => {
            cancelled = true;
        };
    }, [labelId]);

    const copyManualCode = async () => {
        try {
            await navigator.clipboard.writeText(labelId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            /* clipboard unavailable */
        }
    };

    return (
        <div className="flex w-full flex-col items-center rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:w-56 shrink-0">
            <div className="flex items-center gap-2 text-blue-900">
                <IoQrCodeOutline className="h-4 w-4" aria-hidden />
                <p className="text-xs font-semibold uppercase tracking-wide">
                    QR unit ini
                </p>
            </div>
            <div className="relative mt-3 h-40 w-40 overflow-hidden rounded-lg border border-white bg-white p-2 shadow-sm">
                <Image
                    src={qrDataUrl || "/placeholder.png"}
                    alt={`QR ${unitCode}`}
                    fill
                    unoptimized
                    className="object-contain p-1"
                    sizes="160px"
                />
            </div>
            <p className="mt-1 text-[10px] font-medium text-slate-500">
                Unit {unitCode}
            </p>
            <div className="mt-4 w-full border-t border-slate-200 pt-3">
                <p className="text-xs font-semibold text-slate-700">
                    Kode manual
                </p>
                <p className="mt-1 break-all rounded-lg border border-slate-200 bg-white px-2 py-2 text-center font-mono text-[10px] leading-relaxed text-slate-800">
                    {labelId}
                </p>
                <button
                    type="button"
                    onClick={copyManualCode}
                    className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-blue-200 hover:text-blue-900"
                >
                    {copied ? (
                        <>
                            <IoCheckmarkCircle
                                className="h-3.5 w-3.5 text-emerald-600"
                                aria-hidden
                            />
                            Tersalin
                        </>
                    ) : (
                        <>
                            <IoCopyOutline className="h-3.5 w-3.5" aria-hidden />
                            Salin kode
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

function DetailSkeleton() {
    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 animate-pulse">
            <div className="h-10 w-40 rounded-lg bg-slate-200" />
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col gap-6 sm:flex-row">
                    <div className="h-56 w-full sm:w-56 shrink-0 rounded-xl bg-slate-200" />
                    <div className="flex-1 space-y-3">
                        <div className="h-8 w-2/3 rounded-lg bg-slate-200" />
                        <div className="h-4 w-full rounded bg-slate-100" />
                        <div className="h-4 w-4/5 rounded bg-slate-100" />
                        <div className="h-6 w-32 rounded-full bg-slate-100" />
                    </div>
                </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 h-64 bg-slate-50" />
        </div>
    );
}

function TimelineCard({
    item,
}: {
    item: CustomerJourney["timeline"][0];
}) {
    const note = stripReturnPhoto(item.description);
    const displayNote =
        note && note !== item.title ? note : "";

    return (
        <div className="relative pb-8 last:pb-0">
            <div className="absolute -left-[calc(1.5rem+5px)] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-900 shadow-sm" />
            <div
                className={`rounded-xl border p-4 shadow-sm ${
                    item.isReturnEvent
                        ? "border-amber-200 bg-amber-50/60"
                        : "border-slate-200 bg-white"
                }`}
            >
                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-900">
                    {item.stageLabel}
                </span>
                <h4 className="mt-2 text-base font-semibold text-slate-900">
                    {item.title}
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                    {formatDate(item.occurredAt)}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-700">
                    {item.companyName}
                    {item.handlerName ? ` · ${item.handlerName}` : ""}
                </p>
                {displayNote && (
                    <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">
                        {displayNote}
                    </p>
                )}
            </div>
        </div>
    );
}

const DetailedLabels = ({ labelId }: Props) => {
    const { fetchJourney, loading, error } = useCustomerJourney();
    const { fetchProductById } = useProduct();
    const [journey, setJourney] = useState<CustomerJourney | null>(null);
    const [product, setProduct] = useState<Product | null>(null);

    useEffect(() => {
        if (!labelId) return;
        fetchJourney(labelId).then((data) => setJourney(data));
    }, [labelId, fetchJourney]);

    useEffect(() => {
        if (!journey?.product.id) return;
        fetchProductById(String(journey.product.id)).then((data) => {
            if (data) setProduct(data);
        });
    }, [journey?.product.id, fetchProductById]);

    if (loading && !journey) {
        return <DetailSkeleton />;
    }

    if (error || !journey) {
        return (
            <div className="w-full max-w-5xl mx-auto">
                <Link
                    href="/dashboard/list-barang"
                    className="inline-flex items-center gap-2 text-sm font-medium text-blue-900 hover:underline mb-6"
                >
                    <IoArrowBack className="h-4 w-4" aria-hidden />
                    Kembali ke List Barang
                </Link>
                <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
                    <p className="font-medium text-red-800">
                        {error ?? "Data barang tidak ditemukan"}
                    </p>
                    <p className="mt-2 text-sm text-red-700">
                        Produk tidak dapat dimuat. Coba kembali ke daftar barang.
                    </p>
                </div>
            </div>
        );
    }

    const imageSrc = getProductImageSrc(product);
    const statusLabel = invoiceStatusLabel(journey.currentStatus);
    const statusClass = invoiceStatusClass(journey.currentStatus);

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6">
            <Link
                href="/dashboard/list-barang"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-900"
            >
                <IoArrowBack className="h-4 w-4" aria-hidden />
                Kembali ke List Barang
            </Link>

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-start lg:gap-8 sm:p-8">
                    <div className="relative mx-auto h-56 w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:mx-0 sm:h-56 sm:w-56">
                        <Image
                            src={imageSrc}
                            alt={journey.product.name}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 224px"
                        />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-900">
                            Detail Barang
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                            {journey.product.name}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            {journey.product.description}
                        </p>
                        <p className="mt-3 text-sm text-slate-600">
                            <span className="font-medium text-slate-800">
                                Pabrik asal:
                            </span>{" "}
                            {journey.product.factoryName}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}`}
                            >
                                {statusLabel}
                            </span>
                            <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                                {parseLabelUnitCode(labelId)}
                            </span>
                        </div>
                    </div>
                    <LabelQrPanel labelId={labelId} />
                </div>
            </section>

            {(journey.batch || journey.qc) && (
                <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {journey.batch && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                                <div className="flex items-center gap-2 text-blue-900">
                                    <IoTimeOutline
                                        className="h-5 w-5"
                                        aria-hidden
                                    />
                                    <h3 className="text-sm font-semibold uppercase tracking-wide">
                                        Informasi batch
                                    </h3>
                                </div>
                                <dl className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-slate-600">
                                            Nomor batch
                                        </dt>
                                        <dd className="font-semibold text-slate-900">
                                            {journey.batch.batchNumber}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-slate-600">
                                            Diproduksi
                                        </dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDateOnly(
                                                journey.batch.productionDate
                                            )}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-slate-600">
                                            Kedaluwarsa
                                        </dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDateOnly(
                                                journey.batch.expiredDate
                                            )}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        )}
                        {journey.qc && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                                <div className="flex items-center gap-2 text-blue-900">
                                    <IoShieldCheckmarkOutline
                                        className="h-5 w-5"
                                        aria-hidden
                                    />
                                    <h3 className="text-sm font-semibold uppercase tracking-wide">
                                        QC pabrik
                                    </h3>
                                </div>
                                <p className="mt-3 text-lg font-semibold text-slate-900">
                                    {journey.qc.result === "PASSED"
                                        ? "Lolos QC"
                                        : "Tidak lolos QC"}
                                </p>
                                <p className="mt-2 text-sm text-slate-600">
                                    {stripReturnPhoto(journey.qc.conditionNote)}
                                </p>
                                <p className="mt-2 text-xs text-slate-500">
                                    {formatDate(journey.qc.checkedAt)}
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            )}

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8 flex items-start gap-3 border-b border-slate-200 pb-6">
                    <IoCubeOutline
                        className="mt-0.5 h-6 w-6 shrink-0 text-blue-900"
                        aria-hidden
                    />
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-900">
                            Riwayat perjalanan
                        </p>
                        <h2 className="mt-1 text-xl font-semibold text-slate-900">
                            Tracking barang
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                            Tahapan dari pabrik hingga tiba di retail, dengan
                            nama perusahaan dan keterangan di setiap langkah.
                        </p>
                    </div>
                </div>

                {journey.timeline.length === 0 ? (
                    <p className="text-center text-sm text-slate-500 py-8">
                        Belum ada riwayat tracking.
                    </p>
                ) : (
                    <div className="relative border-l-2 border-blue-200 pl-8">
                        {journey.timeline.map((item) => (
                            <TimelineCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default DetailedLabels;
