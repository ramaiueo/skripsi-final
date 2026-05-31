"use client"

import Image from "next/image"
import Link from "next/link"
import {
    IoQrCodeOutline,
    IoInformationCircleOutline,
    IoShieldCheckmark,
    IoLink,
    IoFlash,
} from "react-icons/io5"

const FEATURES = [
    { icon: IoShieldCheckmark, label: "Keamanan pangan" },
    { icon: IoLink, label: "Blockchain traceability" },
    { icon: IoFlash, label: "Recall cepat" },
] as const

export default function HomeHero() {
    return (
        <section
            id="Home"
            className="relative min-h-screen overflow-hidden"
        >
            <Image
                src="/assets/images/sucofindo-2.png"
                alt="Sucofindo Background"
                fill
                priority
                className="object-cover object-center"
                sizes="100vw"
            />

            {/* Overlay — foto tetap dominan, teks tetap terbaca */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-blue-950/85 via-blue-900/50 to-blue-800/20"
                aria-hidden
            />
            <div
                className="absolute inset-0 bg-gradient-to-t from-blue-950/70 via-transparent to-transparent"
                aria-hidden
            />
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(56,189,248,0.12),transparent_55%)]"
                aria-hidden
            />

            <div className="relative z-10 flex min-h-screen flex-col justify-center px-4 pb-20 pt-32 md:px-8 lg:px-12 lg:pt-36">
                <div className="container mx-auto max-w-6xl">
                    <div className="max-w-3xl">
                        <div className="home-fade-in mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-cyan-100 backdrop-blur-md">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                            Platform ketertelusuran berbasis blockchain
                        </div>

                        <h1 className="home-fade-in home-fade-in-delay-1 text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl md:text-6xl lg:text-7xl">
                            ChainTrack
                        </h1>
                        <p className="home-fade-in home-fade-in-delay-1 mt-3 text-lg font-medium text-cyan-200/95 sm:text-xl md:text-2xl">
                            Dari farm hingga konsumen — transparan & terlacak
                        </p>
                        <p className="home-fade-in home-fade-in-delay-2 mt-5 max-w-2xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
                            Solusi end-to-end untuk tracking produk makanan dengan
                            teknologi blockchain. Memastikan transparency,
                            accountability, dan rapid recall untuk food safety crisis.
                        </p>

                        <div className="home-fade-in home-fade-in-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Link
                                href="/scan-product"
                                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-blue-950 shadow-lg shadow-blue-950/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-50 hover:shadow-xl"
                            >
                                <IoQrCodeOutline className="h-5 w-5" aria-hidden />
                                Scan Produk Anda
                            </Link>
                            <Link
                                href="/about"
                                className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/20"
                            >
                                <IoInformationCircleOutline
                                    className="h-5 w-5"
                                    aria-hidden
                                />
                                Tentang Kami
                            </Link>
                        </div>

                        <ul className="home-fade-in home-fade-in-delay-4 mt-10 flex flex-wrap gap-2 sm:gap-3">
                            {FEATURES.map(({ icon: Icon, label }) => (
                                <li
                                    key={label}
                                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-blue-50 backdrop-blur-sm sm:text-sm"
                                >
                                    <Icon
                                        className="h-4 w-4 shrink-0 text-cyan-300"
                                        aria-hidden
                                    />
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div
                    className="home-fade-in home-fade-in-delay-4 absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/50 md:flex"
                    aria-hidden
                >
                    <span className="text-xs tracking-widest uppercase">
                        Scroll
                    </span>
                    <span className="block h-8 w-px animate-pulse bg-gradient-to-b from-white/60 to-transparent" />
                </div>
            </div>
        </section>
    )
}
