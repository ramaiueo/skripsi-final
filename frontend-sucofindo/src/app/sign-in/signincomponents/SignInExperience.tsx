"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import type { ReactNode } from "react"
import {
    IoArrowBack,
    IoQrCodeOutline,
    IoShieldCheckmark,
    IoGitNetworkOutline,
} from "react-icons/io5"

const STATS = [
    {
        icon: IoShieldCheckmark,
        label: "Blockchain",
        desc: "Data anti-tamper",
    },
    {
        icon: IoGitNetworkOutline,
        label: "Rantai distribusi",
        desc: "Pabrik ke konsumen",
    },
    {
        icon: IoQrCodeOutline,
        label: "QR tracking",
        desc: "Scan instan",
    },
] as const

type Props = {
    backHref: string
    backLabel: string
    formTitle: string
    formSubtitle: string
    showBrand?: boolean
    children: ReactNode
}

export default function SignInExperience({
    backHref,
    backLabel,
    formTitle,
    formSubtitle,
    showBrand = true,
    children,
}: Props) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="overflow-hidden rounded-2xl border border-white/60 bg-white/95 shadow-xl shadow-blue-900/10 backdrop-blur-sm lg:grid lg:grid-cols-5"
        >
            {showBrand && (
                <div className="relative hidden flex-col justify-between bg-gradient-to-br from-blue-50 via-sky-50/95 to-blue-100/90 p-8 lg:col-span-2 lg:flex lg:p-10">
                    <div className="relative">
                        <Link
                            href={backHref}
                            className="mb-8 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-blue-700/90 transition-colors hover:bg-blue-100/60 hover:text-blue-900"
                        >
                            <IoArrowBack className="h-4 w-4" aria-hidden />
                            {backLabel}
                        </Link>

                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-blue-100">
                                <Image
                                    src="/assets/icons/sucoffindo.png"
                                    alt="Sucofindo"
                                    width={36}
                                    height={36}
                                />
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600/80">
                                    Powered by
                                </p>
                                <p className="text-base font-semibold text-blue-950">
                                    Sucofindo
                                </p>
                            </div>
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight text-blue-950 xl:text-4xl">
                            ChainTrack
                        </h2>
                        <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-slate-600">
                            Kendali rantai pasok pangan — transparan, aman, dan
                            siap audit.
                        </p>
                    </div>

                    <ul className="relative mt-10 space-y-2.5">
                        {STATS.map(({ icon: Icon, label, desc }) => (
                            <li
                                key={label}
                                className="flex items-center gap-3 rounded-xl border border-blue-100/80 bg-white/70 px-3.5 py-3"
                            >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                                    <Icon className="h-4 w-4" aria-hidden />
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        {label}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {desc}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="relative bg-white lg:col-span-3">
                <div className="border-b border-blue-50 px-6 py-5 sm:px-8 sm:py-6">
                    <Link
                        href={backHref}
                        className={`mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-blue-800 ${showBrand ? "lg:hidden" : ""}`}
                    >
                        <IoArrowBack className="h-4 w-4" aria-hidden />
                        {backLabel}
                    </Link>

                    {showBrand && (
                        <div className="mb-3 flex items-center gap-2.5 lg:hidden">
                            <Image
                                src="/assets/icons/sucoffindo.png"
                                alt="Sucofindo"
                                width={36}
                                height={36}
                                className="rounded-lg"
                            />
                            <span className="text-sm font-semibold text-blue-900">
                                ChainTrack
                            </span>
                        </div>
                    )}

                    <h1 className="text-xl font-semibold tracking-tight text-slate-800 sm:text-2xl">
                        {formTitle}
                    </h1>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        {formSubtitle}
                    </p>
                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-7">{children}</div>
            </div>
        </motion.div>
    )
}
