"use client"

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts"

export default function DashboardCharts({
    data,
    title = "Ringkasan",
}: {
    data: { name: string; value: number }[]
    title?: string
}) {
    if (!data.length || data.every((d) => d.value === 0)) {
        return (
            <div className="rounded-2xl border border-dashed border-blue-200/60 bg-white/80 px-6 py-12 text-center backdrop-blur-sm">
                <p className="text-sm font-medium text-slate-600">
                    Belum ada data untuk ditampilkan
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-md shadow-blue-900/5 backdrop-blur-sm">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs text-slate-500 mb-6">
                Statistik real-time dari sistem
            </p>
            <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data} barCategoryGap="20%">
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="name"
                        tick={{ fill: "#64748b", fontSize: 11 }}
                        axisLine={{ stroke: "#e2e8f0" }}
                        tickLine={false}
                    />
                    <YAxis
                        tick={{ fill: "#64748b", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                    />
                    <Tooltip
                        cursor={{ fill: "rgba(59, 130, 246, 0.06)" }}
                        contentStyle={{
                            backgroundColor: "#fff",
                            borderRadius: "12px",
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                            fontSize: "13px",
                        }}
                    />
                    <Bar
                        dataKey="value"
                        fill="url(#dashBarGradient)"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={56}
                    />
                    <defs>
                        <linearGradient
                            id="dashBarGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#67e8f9" />
                        </linearGradient>
                    </defs>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
