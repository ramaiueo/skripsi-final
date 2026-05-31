"use client"

import type { ReactNode } from "react"
import NavbarComponentsHome from "@/app/components/NavbarComponentsHome"

export default function ScanPageShell({
    children,
}: {
    children: ReactNode
}) {
    return (
        <>
            <NavbarComponentsHome />
            <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-50 via-white to-blue-50/60 pt-28 pb-16 md:pb-24">
                <div
                    className="pointer-events-none absolute inset-0 opacity-60"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle at 15% 10%, rgba(59,130,246,0.1) 0%, transparent 45%), radial-gradient(circle at 85% 70%, rgba(99,102,241,0.08) 0%, transparent 40%)",
                    }}
                    aria-hidden
                />
                <div className="relative z-10 px-4 lg:px-8">
                    <div className="container mx-auto max-w-6xl">{children}</div>
                </div>
            </main>
        </>
    )
}
