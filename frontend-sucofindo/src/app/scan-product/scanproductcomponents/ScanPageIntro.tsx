"use client"

import { IoQrCodeOutline, IoShieldCheckmark } from "react-icons/io5"

export default function ScanPageIntro() {
    return (
        <div className="mb-8 md:mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800 mb-4">
                <IoShieldCheckmark className="h-4 w-4 text-emerald-600" aria-hidden />
                Verifikasi produk publik
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Scan Produk
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-600 sm:text-lg">
                Pindai QR code pada label produk atau masukkan kode manual untuk
                melihat perjalanan produk yang tercatat di blockchain.
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <IoQrCodeOutline className="h-5 w-5 text-blue-700" aria-hidden />
                <span>Kamera perangkat atau input kode label</span>
            </div>
        </div>
    )
}
