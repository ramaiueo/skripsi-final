"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { IoCamera, IoKeypad } from "react-icons/io5";
import { normalizeScannedId } from "@/app/lib/normalizeScannedId";

interface Props {
    onProductCode: (code: string) => void;
    disabled?: boolean;
}

const ScanProductAdmin: React.FC<Props> = ({
    onProductCode,
    disabled = false,
}) => {
    const readerId = useId().replace(/:/g, "");
    const [mode, setMode] = useState<"camera" | "code">("camera");
    const [productCode, setProductCode] = useState("");
    const isTransitioningRef = useRef(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const isScanningRef = useRef(false);

    useEffect(() => {
        if (scannerRef.current) return;
        scannerRef.current = new Html5Qrcode(readerId);

        return () => {
            const cleanupScanner = async () => {
                try {
                    if (isScanningRef.current) {
                        await scannerRef.current?.stop();
                        isScanningRef.current = false;
                    }
                    await scannerRef.current?.clear();
                } catch (err) {
                    console.warn("Cleanup error:", err);
                }
            };
            cleanupScanner();
        };
    }, [readerId]);

    useEffect(() => {
        const initScanner = async () => {
            if (!scannerRef.current || isTransitioningRef.current) return;
            isTransitioningRef.current = true;

            if (mode === "camera" && !disabled) {
                const reader = document.getElementById(readerId);
                if (!reader || reader.clientWidth === 0) {
                    setTimeout(initScanner, 200);
                    isTransitioningRef.current = false;
                    return;
                }

                try {
                    if (isScanningRef.current) {
                        await scannerRef.current.stop().catch(() => {});
                        isScanningRef.current = false;
                    }
                    await scannerRef.current.start(
                        { facingMode: "environment" },
                        { fps: 20, qrbox: { width: 200, height: 200 } },
                        (decodedText) => {
                            onProductCode(normalizeScannedId(decodedText));
                            scannerRef.current?.stop();
                            isScanningRef.current = false;
                        },
                        () => {}
                    );
                    isScanningRef.current = true;
                } catch (err) {
                    console.error("Failed to start scanner:", err);
                }
            } else if (isScanningRef.current) {
                await scannerRef.current.stop().catch(() => {});
                isScanningRef.current = false;
            }

            isTransitioningRef.current = false;
        };

        initScanner();
    }, [mode, onProductCode, disabled, readerId]);

    const switchMode = (m: "camera" | "code") => {
        if (disabled) return;
        setMode(m);
        if (m === "code") setProductCode("");
    };

    if (disabled) {
        return (
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 py-10 text-center text-sm text-slate-500">
                Isi form terlebih dahulu untuk mengaktifkan scanner.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="inline-flex rounded-lg border border-slate-200 p-1">
                <button
                    type="button"
                    onClick={() => switchMode("camera")}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                        mode === "camera"
                            ? "bg-blue-900 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                    <IoCamera className="h-4 w-4" />
                    Kamera
                </button>
                <button
                    type="button"
                    onClick={() => switchMode("code")}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                        mode === "code"
                            ? "bg-blue-900 text-white"
                            : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                    <IoKeypad className="h-4 w-4" />
                    Kode manual
                </button>
            </div>

            <div className="grid gap-5 md:grid-cols-5">
                <div className="md:col-span-3">
                    {mode === "camera" ? (
                        <div className="overflow-hidden rounded-lg border border-slate-300">
                            <div className="border-b border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300">
                                Kamera — arahkan ke QR
                            </div>
                            <div
                                id={readerId}
                                className="min-h-[280px] bg-slate-900 [&_video]:w-full"
                            />
                        </div>
                    ) : (
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                            <label
                                htmlFor="manual-scan-code"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                Kode invoice / label
                            </label>
                            <input
                                id="manual-scan-code"
                                type="text"
                                value={productCode}
                                onChange={(e) =>
                                    setProductCode(e.target.value)
                                }
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" &&
                                        productCode.trim()
                                    ) {
                                        onProductCode(
                                            normalizeScannedId(productCode)
                                        );
                                    }
                                }}
                                placeholder="INVOICE-..."
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-blue-900 focus:outline-none focus:ring-1 focus:ring-blue-900"
                                autoFocus
                            />
                            <button
                                type="button"
                                onClick={() =>
                                    productCode.trim() &&
                                    onProductCode(
                                        normalizeScannedId(productCode)
                                    )
                                }
                                disabled={!productCode.trim()}
                                className="mt-3 rounded-lg bg-yellow-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Kirim
                            </button>
                        </div>
                    )}
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 md:col-span-2">
                    <p className="text-sm font-medium text-slate-800">
                        {mode === "camera"
                            ? "Scan dengan kamera"
                            : "Input manual"}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {mode === "camera"
                            ? "Izinkan akses kamera jika diminta browser. QR invoice batch atau label produk pada batch yang sama bisa dipakai."
                            : "Gunakan jika kamera tidak tersedia. Ketik ID persis seperti pada invoice atau label."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ScanProductAdmin;
