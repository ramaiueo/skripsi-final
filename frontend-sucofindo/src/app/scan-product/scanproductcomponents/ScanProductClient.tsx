"use client"

import { useState } from "react"
import Header from "./Header"
import ScanPageShell from "./ScanPageShell"
import ScanPageIntro from "./ScanPageIntro"
import ScanProductModal from "./ScanProductModal"
import JourneyProduct from "./JourneyProduct"

export default function ScanProductClient() {
    const [labelId, setLabelId] = useState<string | null>(null)

    return (
        <ScanPageShell>
            <header className="mb-8 border-b border-slate-200 pb-6">
                <Header className="mb-5" />
                <ScanPageIntro />
            </header>
            <ScanProductModal onLabelCode={setLabelId} />

            {labelId && (
                <section
                    id="InformationProduct"
                    className="mt-12 border-t border-slate-200 pt-12"
                    aria-label="Riwayat perjalanan produk"
                >
                    <JourneyProduct labelId={labelId} />
                </section>
            )}
        </ScanPageShell>
    )
}
