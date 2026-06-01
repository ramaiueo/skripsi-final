"use client";

import { useEffect } from "react";
import {
    useReturns,
    RETURN_REASON_LABELS,
    RETURN_STATUS_LABELS,
    ReturnReason,
    ReturnCaseDetail,
} from "@/app/hooks/useReturns";
import DashboardCharts from "../../admincomponents/dashboard/DashboardCharts";
import ReturnPhotoLightbox from "../../admincomponents/ReturnPhotoLightbox";

const REASON_COLORS: Record<ReturnReason, string> = {
    DAMAGED: "bg-red-500",
    EXPIRED: "bg-amber-500",
    WRONG_PRODUCT: "bg-violet-500",
    OTHER: "bg-slate-500",
};

const ROLE_BADGE: Record<string, string> = {
    RETAIL: "bg-emerald-100 text-emerald-900 ring-emerald-200",
    AGENT: "bg-blue-100 text-blue-900 ring-blue-200",
    DISTRIBUTOR: "bg-violet-100 text-violet-900 ring-violet-200",
    FACTORY: "bg-amber-100 text-amber-900 ring-amber-200",
};

export default function LaporanDefectPage() {
    const { analytics, fetchAnalytics, loading } = useReturns();

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const monthChartData =
        analytics?.returnsByMonth.map((m) => ({
            name: m.month,
            value: m.count,
        })) ?? [];

    const productChartData =
        analytics?.returnsByProduct.map((p) => ({
            name:
                p.productName.length > 20
                    ? p.productName.slice(0, 20) + "…"
                    : p.productName,
            value: p.count,
        })) ?? [];

    const uniqueLabels =
        analytics?.totalUniqueLabels ?? analytics?.totalReturns ?? 0;
    const totalAttempts = analytics?.totalAttempts ?? uniqueLabels;

    return (
        <div className="w-full space-y-6 p-2 sm:p-4">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    Laporan Defect & Return
                </h2>
                <p className="mt-1 max-w-3xl text-sm text-slate-600">
                    Satu barang (label QR) hanya dihitung sekali meskipun
                    dilaporkan ulang. Detail di bawah menampilkan setiap
                    percobaan laporan beserta alasan di tiap role (Retail,
                    Agent, Distributor, Pabrik).
                </p>
            </div>

            {loading && !analytics ? (
                <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                    Memuat analisis...
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Barang unik diretur"
                            value={uniqueLabels}
                            hint="Berdasarkan label QR"
                        />
                        <StatCard
                            title="Total percobaan laporan"
                            value={totalAttempts}
                            hint="Termasuk laporan ulang"
                        />
                        <StatCard
                            title="Seri / produk terdampak"
                            value={analytics?.returnsByProduct.length ?? 0}
                        />
                        <StatCard
                            title="Jenis alasan return"
                            value={
                                analytics?.returnsByReason.filter(
                                    (r) => r.count > 0
                                ).length ?? 0
                            }
                        />
                    </div>

                    {totalAttempts > uniqueLabels && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                            Ada{" "}
                            <strong>{totalAttempts - uniqueLabels}</strong>{" "}
                            laporan ulang untuk label yang sama (misalnya
                            ditolak lalu diajukan lagi dengan foto). Lihat
                            detail per label di bawah.
                        </div>
                    )}

                    <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md backdrop-blur-sm">
                        <h3 className="mb-4 text-base font-semibold text-slate-900">
                            Persentase per alasan (per barang unik)
                        </h3>
                        <div className="space-y-3">
                            {analytics?.returnsByReason.map((item) => (
                                <div key={item.reason}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span className="font-medium text-slate-700">
                                            {RETURN_REASON_LABELS[item.reason]}
                                        </span>
                                        <span className="text-slate-500">
                                            {item.count} barang ({item.percentage}
                                            %)
                                        </span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full ${REASON_COLORS[item.reason]}`}
                                            style={{
                                                width: `${item.percentage}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <DashboardCharts
                            title="Barang unik per seri produk"
                            data={productChartData}
                        />
                        <DashboardCharts
                            title="Barang unik per bulan (laporan pertama)"
                            data={monthChartData}
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                            Detail per barang (label QR)
                        </h3>
                        {!analytics?.returnCases?.length ? (
                            <p className="text-sm text-slate-500">
                                Belum ada data return
                            </p>
                        ) : (
                            analytics.returnCases.map((item) => (
                                <ReturnCaseCard key={item.labelId} item={item} />
                            ))
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function ReturnCaseCard({ item }: { item: ReturnCaseDetail }) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50/80 px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Seri produk
                        </p>
                        <h4 className="mt-0.5 text-lg font-semibold text-slate-900">
                            {item.productName}
                        </h4>
                        <p className="mt-1 font-mono text-xs text-slate-600 sm:text-sm">
                            {item.labelId}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-800">
                            {item.attemptCount}× laporan
                        </span>
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-900">
                            Status: {RETURN_STATUS_LABELS[item.latestStatus]}
                        </span>
                    </div>
                </div>
            </div>

            <div className="divide-y divide-slate-100">
                {item.attempts.map((attempt, idx) => (
                    <div key={attempt.id} className="p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-slate-900">
                                    Percobaan laporan #{idx + 1}
                                </span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                        attempt.status === "REJECTED"
                                            ? "bg-red-100 text-red-800"
                                            : attempt.status === "COMPLETED"
                                              ? "bg-emerald-100 text-emerald-800"
                                              : "bg-blue-100 text-blue-800"
                                    }`}
                                >
                                    {RETURN_STATUS_LABELS[attempt.status]}
                                </span>
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                                    {RETURN_REASON_LABELS[attempt.reason]}
                                </span>
                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                        attempt.hasPhoto
                                            ? "bg-emerald-50 text-emerald-800"
                                            : "bg-red-50 text-red-800"
                                    }`}
                                >
                                    {attempt.hasPhoto
                                        ? "Ada foto"
                                        : "Tanpa foto"}
                                </span>
                            </div>

                            {attempt.photoUrl && (
                                <ReturnPhotoLightbox
                                    photoUrl={attempt.photoUrl}
                                    thumbnailClassName="h-20 w-20 object-cover sm:h-24 sm:w-24"
                                    detail={{
                                        labelId: item.labelId,
                                        productName: item.productName,
                                        reasonLabel:
                                            RETURN_REASON_LABELS[
                                                attempt.reason
                                            ],
                                        description: attempt.description,
                                        statusLabel:
                                            RETURN_STATUS_LABELS[
                                                attempt.status
                                            ],
                                        metaLine: attempt.retailCompanyName
                                            ? `Retail: ${attempt.retailCompanyName}`
                                            : undefined,
                                        createdAt: attempt.createdAt,
                                    }}
                                />
                            )}
                        </div>

                        <div className="mt-4 space-y-3">
                                <p className="text-sm text-slate-600">
                                    <span className="font-medium text-slate-800">
                                        Waktu:
                                    </span>{" "}
                                    {new Date(attempt.createdAt).toLocaleString(
                                        "id-ID",
                                        {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        }
                                    )}
                                    {attempt.retailCompanyName && (
                                        <>
                                            {" "}
                                            ·{" "}
                                            <span className="font-medium">
                                                {attempt.retailCompanyName}
                                            </span>
                                        </>
                                    )}
                                </p>

                                <div>
                                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        Alasan & catatan per role
                                    </p>
                                    <div className="space-y-2">
                                        {attempt.roleNotes.map((note, i) => (
                                            <div
                                                key={`${note.role}-${i}`}
                                                className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3"
                                            >
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                                                            ROLE_BADGE[
                                                                note.role
                                                            ] ??
                                                            "bg-slate-100 text-slate-800 ring-slate-200"
                                                        }`}
                                                    >
                                                        {note.roleLabel}
                                                    </span>
                                                    <span className="text-sm font-medium text-slate-800">
                                                        {note.action}
                                                    </span>
                                                </div>
                                                {note.notes && (
                                                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                                        {note.notes}
                                                    </p>
                                                )}
                                                <p className="mt-2 text-xs text-slate-400">
                                                    {note.handlerName &&
                                                        `${note.handlerName} · `}
                                                    {new Date(
                                                        note.createdAt
                                                    ).toLocaleString("id-ID", {
                                                        dateStyle: "short",
                                                        timeStyle: "short",
                                                    })}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    hint,
}: {
    title: string;
    value: number;
    hint?: string;
}) {
    return (
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-md backdrop-blur-sm">
            <p className="text-sm text-slate-600">{title}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
            {hint && (
                <p className="mt-1 text-xs text-slate-500">{hint}</p>
            )}
        </div>
    );
}
