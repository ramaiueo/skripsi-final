"use client";

import { useState } from "react";
import ScanInvoiceModal from "./ScanInvoiceModal";
import ScanProductAdmin from "./ScanProductAdmin";
import { normalizeScannedId } from "@/app/lib/normalizeScannedId";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    expectedLabelId: string;
    title: string;
    onVerified: (scannedLabelId: string) => void;
};

export default function ReturnVerifyScanModal({
    isOpen,
    onClose,
    expectedLabelId,
    title,
    onVerified,
}: Props) {
    const [manualCode, setManualCode] = useState("");
    const [error, setError] = useState("");

    const verify = (raw: string) => {
        const code = normalizeScannedId(raw);
        const expected = normalizeScannedId(expectedLabelId);
        if (!code) {
            setError("Kode label wajib diisi");
            return;
        }
        if (code !== expected && !code.startsWith(`${expected}-`)) {
            setError(
                `QR tidak cocok. Harus label "${expected}", Anda scan "${code}"`
            );
            return;
        }
        setError("");
        onVerified(code);
        onClose();
        setManualCode("");
    };

    return (
        <ScanInvoiceModal isOpen={isOpen} onClose={onClose}>
            <div className="space-y-4 p-2">
                <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-600">
                    Scan QR label produk untuk verifikasi:{" "}
                    <span className="font-mono font-medium">{expectedLabelId}</span>
                </p>
                <ScanProductAdmin
                    onProductCode={(code) => verify(code)}
                />
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                        placeholder="Atau ketik kode label"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <button
                        type="button"
                        onClick={() => verify(manualCode)}
                        className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                    >
                        Verifikasi
                    </button>
                </div>
                {error && (
                    <p className="text-sm text-red-600" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </ScanInvoiceModal>
    );
}
