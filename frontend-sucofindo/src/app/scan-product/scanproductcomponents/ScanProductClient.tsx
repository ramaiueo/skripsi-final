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
            <ScanPageIntro />
            <Header />
            <ScanProductModal onLabelCode={setLabelId} />

            {labelId && (
                <section
                    id="InformationProduct"
                    className="mt-12 border-t border-slate-200/80 pt-12"
                    aria-label="Riwayat produk"
                >
                    <JourneyProduct labelId={labelId} />
                </section>
            )}
        </ScanPageShell>
    )
}
