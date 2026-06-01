"use client";

import { useEffect, useState } from "react";
import {
    useReturns,
    RETURN_REASON_LABELS,
    RETURN_STATUS_LABELS,
    ReturnRequest,
} from "@/app/hooks/useReturns";
import SuccessPopUpModal from "./SuccessPopUpModal";
import ErrorPopUpModal from "./ErrorPopUpModal";
import ReturnPhotoLightbox from "./ReturnPhotoLightbox";

type Props = {
    canProcess?: boolean;
    title?: string;
    subtitle?: string;
};

export default function ReturnProcessList({
    canProcess = true,
    title = "Daftar Return Masuk",
    subtitle = "Proses atau tolak return yang masuk ke perusahaan Anda",
}: Props) {
    const { returns, fetchReturns, processReturn, rejectReturn, loading } =
        useReturns();
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        fetchReturns();
    }, [fetchReturns]);

    const handleProcess = async (item: ReturnRequest) => {
        try {
            setProcessingId(item.id);
            await processReturn(item.id);
            setSuccessMessage("Return berhasil diproses dan diteruskan");
            setShowSuccess(true);
            await fetchReturns();
        } catch (err: any) {
            setErrorMessage(
                err.response?.data?.message || "Gagal memproses return"
            );
            setShowError(true);
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (item: ReturnRequest) => {
        const notes = rejectNotes[item.id]?.trim();
        if (!notes) {
            setErrorMessage("Masukkan alasan penolakan terlebih dahulu");
            setShowError(true);
            return;
        }
        try {
            setProcessingId(item.id);
            await rejectReturn(item.id, notes);
            setSuccessMessage("Return berhasil ditolak");
            setShowSuccess(true);
            await fetchReturns();
        } catch (err: any) {
            setErrorMessage(
                err.response?.data?.message || "Gagal menolak return"
            );
            setShowError(true);
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="w-full space-y-6">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
                <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            </div>

            {loading && returns.length === 0 ? (
                <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                    Memuat data return...
                </div>
            ) : returns.length === 0 ? (
                <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                    Tidak ada return masuk saat ini
                </div>
            ) : (
                <div className="grid gap-4">
                    {returns.map((item) => (
                        <ReturnCard
                            key={item.id}
                            item={item}
                            canProcess={canProcess}
                            processing={processingId === item.id}
                            rejectNote={rejectNotes[item.id] ?? ""}
                            onRejectNoteChange={(v) =>
                                setRejectNotes((prev) => ({
                                    ...prev,
                                    [item.id]: v,
                                }))
                            }
                            onProcess={() => handleProcess(item)}
                            onReject={() => handleReject(item)}
                        />
                    ))}
                </div>
            )}

            <SuccessPopUpModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                message={errorMessage}
            />
        </div>
    );
}

function ReturnCard({
    item,
    canProcess,
    processing,
    rejectNote,
    onRejectNoteChange,
    onProcess,
    onReject,
}: {
    item: ReturnRequest;
    canProcess: boolean;
    processing: boolean;
    rejectNote: string;
    onRejectNoteChange: (v: string) => void;
    onProcess: () => void;
    onReject: () => void;
}) {
    const showActions =
        canProcess &&
        !["COMPLETED", "REJECTED"].includes(item.status);

    return (
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-md backdrop-blur-sm sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                            {item.labelId}
                        </span>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                            {RETURN_STATUS_LABELS[item.status]}
                        </span>
                    </div>
                    {item.productName && (
                        <p className="text-sm font-medium text-slate-800">
                            {item.productName}
                        </p>
                    )}
                    <p className="text-sm text-slate-600">
                        <span className="font-medium">Alasan:</span>{" "}
                        {RETURN_REASON_LABELS[item.reason]}
                    </p>
                    {item.description && (
                        <p className="text-sm text-slate-600">
                            <span className="font-medium">Deskripsi:</span>{" "}
                            {item.description}
                        </p>
                    )}
                    {item.companyName && (
                        <p className="text-sm text-slate-500">
                            Dari: {item.companyName}
                            {item.initiatorName && ` · ${item.initiatorName}`}
                        </p>
                    )}
                    <p className="text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleString("id-ID")}
                    </p>
                </div>

                {item.photoUrl && (
                    <ReturnPhotoLightbox
                        photoUrl={item.photoUrl}
                        detail={{
                            labelId: item.labelId,
                            productName: item.productName,
                            reasonLabel: RETURN_REASON_LABELS[item.reason],
                            description: item.description,
                            statusLabel: RETURN_STATUS_LABELS[item.status],
                            metaLine: item.companyName
                                ? `Dari: ${item.companyName}${item.initiatorName ? ` · ${item.initiatorName}` : ""}`
                                : undefined,
                            createdAt: item.createdAt,
                        }}
                    />
                )}
            </div>

            {showActions && (
                <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                    <input
                        type="text"
                        value={rejectNote}
                        onChange={(e) => onRejectNoteChange(e.target.value)}
                        placeholder="Alasan penolakan (wajib jika tolak)"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            disabled={processing}
                            onClick={onProcess}
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {processing ? "Memproses..." : "Proses & Teruskan"}
                        </button>
                        <button
                            type="button"
                            disabled={processing}
                            onClick={onReject}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                            Tolak Return
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
