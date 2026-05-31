"use client"

import type { ReactNode } from "react"
import { formatUserRoleLabel } from "../pageTitle"

type Props = {
    userName?: string
    role?: string
    subRole?: string | null
    title: string
    subtitle?: string
    children: ReactNode
}

export default function DashboardShell({
    userName,
    role,
    subRole,
    title,
    subtitle,
    children,
}: Props) {
    const hour = new Date().getHours()
    const greeting =
        hour < 12 ? "Selamat pagi" : hour < 17 ? "Selamat siang" : "Selamat malam"

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-900 px-6 py-8 shadow-xl sm:px-8 sm:py-10">
                <div
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 left-1/4 h-40 w-40 rounded-full bg-violet-500/15 blur-3xl"
                    aria-hidden
                />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-cyan-200/90">
                            {greeting}
                            {userName ? `, ${userName.split(" ")[0]}` : ""}
                        </p>
                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="mt-2 max-w-xl text-sm text-blue-100/75 sm:text-base">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    {role && (
                        <span className="inline-flex w-fit items-center rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-cyan-100 backdrop-blur-sm">
                            {formatUserRoleLabel(role, subRole)}
                        </span>
                    )}
                </div>
            </div>

            {children}
        </div>
    )
}
