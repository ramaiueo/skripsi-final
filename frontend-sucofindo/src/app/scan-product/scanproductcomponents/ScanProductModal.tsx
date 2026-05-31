import React, { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"
import { IoCamera, IoKeypad } from "react-icons/io5"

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
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 md:p-8">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex border border-slate-200 rounded-lg overflow-hidden">
                    <button
                        type="button"
                        onClick={() => switchMode("camera")}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                            mode === "camera"
                                ? "bg-blue-900 text-white"
                                : "bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        <IoCamera className="h-4 w-4" aria-hidden />
                        Kamera
                    </button>
                    <button
                        type="button"
                        onClick={() => switchMode("code")}
                        className={`inline-flex items-center gap-2 border-l border-slate-200 px-4 py-2.5 text-sm font-medium transition-colors ${
                            mode === "code"
                                ? "bg-blue-900 text-white"
                                : "bg-white text-slate-600 hover:bg-slate-50"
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
                        <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-900">
                            <div className="border-b border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-300">
                                Scanner aktif
                            </div>
                            <div
                                id="reader"
                                className="min-h-[280px] w-full [&_video]:rounded-none"
                            />
                        </div>
                    ) : (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8">
                            <label
                                htmlFor="label-code-input"
                                className="mb-2 block text-sm font-medium text-slate-700"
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
                                className="w-full max-w-sm rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    labelId.trim() && onLabelCode(labelId.trim())
                                }
                                disabled={!labelId.trim()}
                                className="mt-4 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Lacak produk
                            </button>
                        </div>
                    )}
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 lg:col-span-2">
                    <h2 className="text-base font-semibold text-slate-900">
                        {mode === "camera"
                            ? "Scan dengan kamera"
                            : "Input kode manual"}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {mode === "camera"
                            ? "Izinkan akses kamera saat diminta. QR yang valid akan menampilkan riwayat perjalanan produk."
                            : "Gunakan opsi ini jika kamera tidak tersedia atau kode rusak. Masukkan teks persis seperti pada label."}
                    </p>
                    <ul className="mt-5 space-y-2 text-sm text-slate-600">
                        <li>Data tercatat di blockchain</li>
                        <li>Riwayat dari pabrik hingga retail</li>
                        <li>Tidak perlu login untuk konsumen</li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default ScanProduct
