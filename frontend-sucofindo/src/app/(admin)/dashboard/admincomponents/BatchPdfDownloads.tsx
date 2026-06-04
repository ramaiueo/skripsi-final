"use client";

import { useState, type MouseEvent } from "react";
import { IoDocumentTextOutline, IoQrCodeOutline } from "react-icons/io5";
import axios from "axios";
import { generateLabelPDF } from "@/app/lib/generateLabelPDF";
import { invoiceDocumentPdfFilename } from "@/app/lib/pdfFilenames";

function stopLinkNavigation(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
}

type Props = {
    invoiceId: string;
    labelIds: string[];
    layout?: "inline" | "stack";
    className?: string;
};

export default function BatchPdfDownloads({
    invoiceId,
    labelIds,
    layout = "inline",
    className = "",
}: Props) {
    const [exportingInvoice, setExportingInvoice] = useState(false);
    const [exportingLabels, setExportingLabels] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canDownloadLabels = labelIds.length > 0;
    const isBusy = exportingInvoice || exportingLabels;

    const downloadInvoice = async () => {
        if (!invoiceId || exportingInvoice) return;
        setExportingInvoice(true);
        setError(null);
        try {
            const token = localStorage.getItem("access_token");
            if (!token) {
                setError("Silakan login ulang.");
                return;
            }
            const res = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/invoices/${encodeURIComponent(invoiceId)}/export`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: "blob",
                }
            );
            const blob = new Blob([res.data], { type: "application/pdf" });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = invoiceDocumentPdfFilename(invoiceId);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            setError("Gagal mengunduh PDF invoice.");
        } finally {
            setExportingInvoice(false);
        }
    };

    const downloadLabels = async () => {
        if (!canDownloadLabels || exportingLabels) return;
        setExportingLabels(true);
        setError(null);
        try {
            await generateLabelPDF(
                { id: invoiceId, labelIds },
                { labelTextSize: 6 }
            );
        } catch {
            setError("Gagal mengunduh PDF label.");
        } finally {
            setExportingLabels(false);
        }
    };

    const containerClass =
        layout === "stack"
            ? "flex flex-col gap-2"
            : "flex flex-wrap gap-2";

    const isStack = layout === "stack";
    const btnBase =
        "inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed";
    const btnSize = isStack
        ? "px-4 py-2.5 text-sm w-full"
        : "px-3 py-1.5 text-xs";

    return (
        <div
            className={className}
            onClick={stopLinkNavigation}
            onMouseDown={stopLinkNavigation}
            role="presentation"
        >
            <div className={containerClass}>
                <button
                    type="button"
                    onClick={(e) => {
                        stopLinkNavigation(e);
                        void downloadInvoice();
                    }}
                    disabled={isBusy}
                    title="Dokumen invoice resmi ChainTrack"
                    className={`${btnBase} ${btnSize} bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:from-blue-500 hover:to-indigo-500`}
                >
                    <IoDocumentTextOutline
                        className={isStack ? "h-5 w-5" : "h-3.5 w-3.5"}
                    />
                    {exportingInvoice
                        ? "..."
                        : isStack
                          ? "PDF Invoice (resmi)"
                          : "PDF Invoice"}
                </button>

                <button
                    type="button"
                    onClick={(e) => {
                        stopLinkNavigation(e);
                        void downloadLabels();
                    }}
                    disabled={isBusy || !canDownloadLabels}
                    title={
                        canDownloadLabels
                            ? "Stiker QR per unit untuk ditempel ke barang"
                            : "Label QR belum tersedia — lolos QC terlebih dahulu"
                    }
                    className={`${btnBase} ${btnSize} bg-amber-500 text-white hover:bg-amber-600`}
                >
                    <IoQrCodeOutline
                        className={isStack ? "h-5 w-5" : "h-3.5 w-3.5"}
                    />
                    {exportingLabels
                        ? "..."
                        : isStack
                          ? canDownloadLabels
                              ? `PDF Label QR (${labelIds.length} stiker)`
                              : "PDF Label QR"
                          : canDownloadLabels
                            ? `Label (${labelIds.length})`
                            : "Label QR"}
                </button>
            </div>
            {error && (
                <p className="mt-2 text-xs text-red-600">{error}</p>
            )}
            {!canDownloadLabels && (
                <p className="mt-2 text-xs text-slate-500">
                    PDF label tersedia setelah batch lolos QC dan QR digenerate.
                </p>
            )}
        </div>
    );
}

export function normalizeInvoiceLabelIds(
    labelIds: unknown
): string[] {
    if (!Array.isArray(labelIds)) return [];
    return labelIds.map((l) =>
        typeof l === "string" ? l : (l as { id: string }).id
    );
}
