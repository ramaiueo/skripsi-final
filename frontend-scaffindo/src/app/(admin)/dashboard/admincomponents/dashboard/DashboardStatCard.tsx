import type { IconType } from "react-icons"

const VARIANTS = {
    blue: {
        ring: "ring-blue-100",
        icon: "bg-blue-100 text-blue-700",
        bar: "bg-blue-500",
    },
    cyan: {
        ring: "ring-cyan-100",
        icon: "bg-cyan-100 text-cyan-700",
        bar: "bg-cyan-500",
    },
    emerald: {
        ring: "ring-emerald-100",
        icon: "bg-emerald-100 text-emerald-700",
        bar: "bg-emerald-500",
    },
    amber: {
        ring: "ring-amber-100",
        icon: "bg-amber-100 text-amber-700",
        bar: "bg-amber-500",
    },
    violet: {
        ring: "ring-violet-100",
        icon: "bg-violet-100 text-violet-700",
        bar: "bg-violet-500",
    },
    rose: {
        ring: "ring-rose-100",
        icon: "bg-rose-100 text-rose-700",
        bar: "bg-rose-500",
    },
} as const

type Variant = keyof typeof VARIANTS

export function DashboardStatCard({
    title,
    value,
    icon: Icon,
    variant = "blue",
    hint,
}: {
    title: string
    value: number | string
    icon?: IconType
    variant?: Variant
    hint?: string
}) {
    const v = VARIANTS[variant]

    return (
        <div
            className={`relative overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-5 shadow-md shadow-blue-900/5 backdrop-blur-sm ring-1 ${v.ring} transition-shadow hover:shadow-lg hover:shadow-blue-900/8`}
        >
            <div className={`absolute left-0 top-0 h-1 w-full ${v.bar}`} aria-hidden />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                        {value}
                    </p>
                    {hint && (
                        <p className="mt-1 text-xs text-slate-400">{hint}</p>
                    )}
                </div>
                {Icon && (
                    <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${v.icon}`}
                    >
                        <Icon className="h-5 w-5" aria-hidden />
                    </span>
                )}
            </div>
        </div>
    )
}
