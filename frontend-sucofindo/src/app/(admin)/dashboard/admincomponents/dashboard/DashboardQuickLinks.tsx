"use client"

import Link from "next/link"
import { IoChevronForward } from "react-icons/io5"
import {
    getQuickLinksForUser,
    getQuickLinkAccentClass,
} from "./dashboardQuickLinks"

export default function DashboardQuickLinks({
    user,
}: {
    user: { role: string; subRole?: string | null }
}) {
    const sections = getQuickLinksForUser(user)

    if (sections.length === 0) return null

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-lg font-bold text-slate-900">
                    Akses cepat fitur
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Menu utama sesuai peran Anda di ChainTrack
                </p>
            </div>

            {sections.map(({ section, links }) => (
                <div key={section}>
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {section}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {links.map((link) => {
                            const Icon = link.icon
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="group flex items-start gap-4 rounded-2xl border border-white/80 bg-white/90 p-4 shadow-md shadow-blue-900/5 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-blue-300/50 hover:shadow-lg"
                                >
                                    <span
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${getQuickLinkAccentClass(link.accent)}`}
                                    >
                                        <Icon className="h-5 w-5" aria-hidden />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold text-slate-900 group-hover:text-blue-900">
                                            {link.label}
                                        </p>
                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                            {link.description}
                                        </p>
                                    </div>
                                    <IoChevronForward
                                        className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
                                        aria-hidden
                                    />
                                </Link>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    )
}
