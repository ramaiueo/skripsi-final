"use client"

import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Header from "./Header"
import ScanPageShell from "./ScanPageShell"
import ScanPageIntro from "./ScanPageIntro"
import ScanProductModal from "./ScanProductModal"
import JourneyProduct from "./JourneyProduct"
import CertificateVerification from "./CertificateVerification"
import { resolveScannedCode } from "@/app/lib/resolveScannedCode"

export default function ScanProductClient() {
    const searchParams = useSearchParams()
    const [labelId, setLabelId] = useState<string | null>(null)
    const [certificateId, setCertificateId] = useState<string | null>(null)

    const handleScan = useCallback((raw: string) => {
        const resolved = resolveScannedCode(raw)
        if (resolved.kind === "cert") {
            setCertificateId(resolved.certificateId)
            setLabelId(null)
        } else {
            setLabelId(resolved.labelId)
            setCertificateId(null)
        }
    }, [])

    useEffect(() => {
        const certFromUrl = searchParams.get("cert")?.trim()
        if (certFromUrl) {
            handleScan(certFromUrl)
        }
    }, [searchParams, handleScan])

    return (
        <ScanPageShell>
            <header className="mb-8 border-b border-slate-200 pb-6">
                <Header className="mb-5" />
                <ScanPageIntro />
            </header>
            <ScanProductModal onLabelCode={handleScan} />

            {certificateId && (
                <section
                    id="InformationCertificate"
                    className="mt-12 border-t border-slate-200 pt-12"
                    aria-label="Verifikasi sertifikat"
                >
                    <CertificateVerification certificateId={certificateId} />
                </section>
            )}

            {labelId && !certificateId && (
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
