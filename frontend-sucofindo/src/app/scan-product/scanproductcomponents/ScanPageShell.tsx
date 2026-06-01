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
            <main className="min-h-screen bg-slate-50 pt-28 pb-16 md:pb-24">
                <div className="px-4 lg:px-8">
                    <div className="container mx-auto max-w-6xl text-slate-900">
                        {children}
                    </div>
                </div>
            </main>
        </>
    )
}
