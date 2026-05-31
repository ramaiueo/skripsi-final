import React, { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"
import {
    IoCamera,
    IoKeypad,
    IoScanOutline,
    IoArrowForward,
} from "react-icons/io5"

interface Props {
    onLabelCode: (code: string) => void
}

const ScanProduct: React.FC<Props> = ({ onLabelCode }) => {
    const [mode, setMode] = useState<"camera" | "code">("camera")
    const [labelId, setLabelId] = useState<string>("")
    const isTransitioningRef = useRef(false)
    const scannerRef = useRef<Html5Qrcode | null>(null)
    const isScanningRef = useRef(false)

    useEffect(() => {
        if (scannerRef.current) return
        scannerRef.current = new Html5Qrcode("reader")

        return () => {
            const cleanupScanner = async () => {
                try {
                    if (isScanningRef.current) {
                        await scannerRef.current?.stop()
                        isScanningRef.current = false
                    }
                    await scannerRef.current?.clear()
                } catch (err) {
                    console.warn("Cleanup error:", err)
                }
            }
            cleanupScanner()
        }
    }, [])

    useEffect(() => {
        const toggleScanner = async () => {
            if (!scannerRef.current || isTransitioningRef.current) return

            isTransitioningRef.current = true

            if (mode === "camera") {
                if (isScanningRef.current) {
                    await scannerRef.current.stop().catch(() => {})
                    isScanningRef.current = false
                }

                try {
                    await scannerRef.current.start(
                        { facingMode: "environment" },
                        { fps: 20 },
                        (decodedText) => {
                            onLabelCode(decodedText)
                            if (isScanningRef.current) {
                                scannerRef.current?.stop().finally(() => {
                                    isScanningRef.current = false
                                })
                            }
                        },
                        (err) => console.warn("QR error:", err)
                    )
                    isScanningRef.current = true
                } catch (err) {
                    console.error("Failed to start scanner:", err)
                }
            } else if (isScanningRef.current) {
                await scannerRef.current.stop().catch(() => {})
                isScanningRef.current = false
            }

            isTransitioningRef.current = false
        }

        toggleScanner()
    }, [mode, onLabelCode])

    const switchMode = (m: "camera" | "code") => {
        setMode(m)
        if (m === "code") setLabelId("")
    }

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-slate-200/50 sm:p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                    <button
                        type="button"
                        onClick={() => switchMode("camera")}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                            mode === "camera"
                                ? "bg-blue-900 text-white shadow-md"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <IoCamera className="h-4 w-4" aria-hidden />
                        Kamera
                    </button>
                    <button
                        type="button"
                        onClick={() => switchMode("code")}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                            mode === "code"
                                ? "bg-blue-900 text-white shadow-md"
                                : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <IoKeypad className="h-4 w-4" aria-hidden />
                        Kode manual
                    </button>
                </div>
                <p className="text-sm text-slate-500">
                    {mode === "camera"
                        ? "Arahkan kamera ke QR pada label produk"
                        : "Masukkan ID label jika QR tidak terbaca"}
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
                <div className="lg:col-span-3">
                    {mode === "camera" ? (
                        <div className="relative overflow-hidden rounded-2xl border-2 border-blue-900/15 bg-slate-950 shadow-inner ring-4 ring-blue-500/10">
                            <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-center gap-2 bg-gradient-to-b from-black/70 to-transparent py-3 text-xs font-medium text-white/90">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                                </span>
                                Scanner aktif
                            </div>
                            <div
                                id="reader"
                                className="min-h-[280px] w-full [&_video]:rounded-none"
                            />
                        </div>
                    ) : (
                        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-blue-50/40 p-8">
                            <IoScanOutline
                                className="mb-4 h-12 w-12 text-blue-800/40"
                                aria-hidden
                            />
                            <label
                                htmlFor="label-code-input"
                                className="mb-2 text-sm font-semibold text-slate-700"
                            >
                                Kode label produk
                            </label>
                            <input
                                id="label-code-input"
                                type="text"
                                value={labelId}
                                onChange={(e) => setLabelId(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && labelId.trim()) {
                                        onLabelCode(labelId.trim())
                                    }
                                }}
                                placeholder="contoh: KaosPrinting-1"
                                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    labelId.trim() && onLabelCode(labelId.trim())
                                }
                                disabled={!labelId.trim()}
                                className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition-all hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Lacak produk
                                <IoArrowForward className="h-4 w-4" aria-hidden />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex flex-col justify-center rounded-2xl border border-slate-100 bg-gradient-to-br from-blue-950 to-indigo-950 p-6 text-white lg:col-span-2">
                    <h2 className="text-lg font-bold">
                        {mode === "camera"
                            ? "Scan dengan kamera"
                            : "Input kode manual"}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-blue-100/85">
                        {mode === "camera"
                            ? "Izinkan akses kamera saat diminta. QR yang valid akan langsung menampilkan riwayat perjalanan produk."
                            : "Gunakan opsi ini jika kamera tidak tersedia atau kode rusak — masukkan teks persis seperti pada label."}
                    </p>
                    <ul className="mt-6 space-y-3 text-sm text-blue-100/90">
                        <li className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                            Data terverifikasi di blockchain
                        </li>
                        <li className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                            Riwayat dari factory hingga retail
                        </li>
                        <li className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                            Tanpa perlu login untuk konsumen
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default ScanProduct
