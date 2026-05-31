"use client";

import { useEffect } from "react";
import {
    useReturns,
    RETURN_REASON_LABELS,
    ReturnReason,
} from "@/app/hooks/useReturns";
import DashboardCharts from "../../admincomponents/dashboard/DashboardCharts";

const REASON_COLORS: Record<ReturnReason, string> = {
    DAMAGED: "bg-red-500",
    EXPIRED: "bg-amber-500",
    WRONG_PRODUCT: "bg-violet-500",
    OTHER: "bg-slate-500",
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
            name: p.productName.length > 20
                ? p.productName.slice(0, 20) + "…"
                : p.productName,
            value: p.count,
        })) ?? [];

    return (
        <div className="w-full space-y-6 p-2 sm:p-4">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    Laporan Defect & Return
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                    Analisis agregat return produk dari seluruh rantai distribusi
                </p>
            </div>

            {loading && !analytics ? (
                <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                    Memuat analisis...
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Total Return"
                            value={analytics?.totalReturns ?? 0}
                        />
                        <StatCard
                            title="Produk Terdampak"
                            value={analytics?.returnsByProduct.length ?? 0}
                        />
                        <StatCard
                            title="Alasan Return"
                            value={analytics?.returnsByReason.filter((r) => r.count > 0).length ?? 0}
                        />
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md backdrop-blur-sm">
                        <h3 className="mb-4 text-base font-semibold text-slate-900">
                            Persentase Return per Alasan
                        </h3>
                        <div className="space-y-3">
                            {analytics?.returnsByReason.map((item) => (
                                <div key={item.reason}>
                                    <div className="mb-1 flex justify-between text-sm">
                                        <span className="font-medium text-slate-700">
                                            {RETURN_REASON_LABELS[item.reason]}
                                        </span>
                                        <span className="text-slate-500">
                                            {item.count} ({item.percentage}%)
                                        </span>
                                    </div>
                                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className={`h-full rounded-full ${REASON_COLORS[item.reason]}`}
                                            style={{ width: `${item.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <DashboardCharts
                            title="Return per Produk"
                            data={productChartData}
                        />
                        <DashboardCharts
                            title="Tren Return per Bulan"
                            data={monthChartData}
                        />
                    </div>

                    <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md backdrop-blur-sm">
                        <h3 className="mb-4 text-base font-semibold text-slate-900">
                            Detail Return per Produk
                        </h3>
                        {analytics?.returnsByProduct.length === 0 ? (
                            <p className="text-sm text-slate-500">Belum ada data return</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 text-slate-600">
                                            <th className="pb-3 pr-4 font-medium">Produk</th>
                                            <th className="pb-3 font-medium">Total Return</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {analytics?.returnsByProduct.map((p) => (
                                            <tr
                                                key={p.productId}
                                                className="border-b border-slate-100"
                                            >
                                                <td className="py-3 pr-4 text-slate-800">
                                                    {p.productName}
                                                </td>
                                                <td className="py-3 font-semibold text-slate-900">
                                                    {p.count}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

function StatCard({ title, value }: { title: string; value: number }) {
    return (
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-md backdrop-blur-sm">
            <p className="text-sm text-slate-600">{title}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
        </div>
    );
}
