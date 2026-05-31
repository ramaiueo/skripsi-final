import Link from "next/link"
import Image from "next/image"
import Menu from "./admincomponents/Menu"
import Navbar from "./admincomponents/Navbar"
import { AuthProvider } from "@/app/(admin)/dashboard/admincomponents/AuthProvider"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Business Admin | ChainTrack",
    description: "Blockchain-based QR Chain Tracking System",
}

function SidebarBrand() {
    return (
        <Link
            href="/dashboard"
            className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 transition-all hover:border-cyan-400/25 hover:bg-white/[0.09]"
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 ring-1 ring-white/15">
                <Image
                    src="/assets/icons/sucoffindo.png"
                    width={28}
                    height={28}
                    alt="Logo Sucofindo"
                    className="object-contain"
                />
            </div>
            <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                    ChainTrack
                </p>
                <p className="truncate text-[11px] text-cyan-200/65">
                    Dashboard Bisnis
                </p>
            </div>
        </Link>
    )
}

function SidebarFooter() {
    return (
        <div className="shrink-0 px-4 pb-4 pt-3">
            <div className="mb-3 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
            <p className="text-center text-[10px] font-medium uppercase tracking-[0.2em] text-blue-300/45">
                Food Traceability
            </p>
        </div>
    )
}

export default function AdminRootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <AuthProvider>
            <div className="flex h-screen font-sans text-slate-800 [color-scheme:light]">
                <aside className="relative hidden min-h-0 w-[272px] shrink-0 flex-col border-r border-white/[0.08] bg-gradient-to-b from-slate-950 via-blue-950 to-indigo-950 shadow-2xl lg:flex">
                    <div
                        className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-cyan-400/35 to-transparent"
                        aria-hidden
                    />
                    <div
                        className="pointer-events-none absolute -left-24 top-0 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl"
                        aria-hidden
                    />
                    <div
                        className="pointer-events-none absolute -right-16 bottom-0 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"
                        aria-hidden
                    />

                    <div className="relative z-10 shrink-0 px-4 pt-5 pb-3">
                        <SidebarBrand />
                    </div>

                    <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                        <div className="sidebar-scroll sidebar-scroll-fade min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-2">
                            <Menu variant="desktop" />
                        </div>
                    </div>

                    <div className="relative z-10 shrink-0">
                        <SidebarFooter />
                    </div>
                </aside>

                <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                    <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#e8f0fc] via-[#f0f6ff] to-[#e4ecf8]"
                        aria-hidden
                    />
                    <div
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(59,130,246,0.12),transparent_50%),radial-gradient(ellipse_at_100%_100%,rgba(99,102,241,0.1),transparent_45%),radial-gradient(ellipse_at_80%_0%,rgba(34,211,238,0.08),transparent_40%)]"
                        aria-hidden
                    />
                    <div
                        className="dashboard-page-grid pointer-events-none absolute inset-0"
                        aria-hidden
                    />
                    <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                        <Menu variant="mobile" />
                        <Navbar />
                        <main className="flex-1 overflow-y-auto px-4 py-6 text-slate-800 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </AuthProvider>
    )
}
