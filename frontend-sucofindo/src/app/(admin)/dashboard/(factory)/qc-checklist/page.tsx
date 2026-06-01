"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SearchProducts from "../../admincomponents/SearchProducts";
import {
    QC_RESULT_LABELS,
    useQcChecklist,
} from "@/app/hooks/useQcChecklist";

type QcTab = "pending" | "history";

function parseTab(value: string | null): QcTab {
    return value === "history" ? "history" : "pending";
}

export default function QcChecklistPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const tab = parseTab(searchParams.get("tab"));

    const { pending, fetchPending, checklists, fetchAll, loading, error } =
        useQcChecklist();
    const [searchQuery, setSearchQuery] = useState("");

    const setTab = useCallback(
        (next: QcTab) => {
            const params = new URLSearchParams(searchParams.toString());
            if (next === "pending") {
                params.delete("tab");
            } else {
                params.set("tab", "history");
            }
            const qs = params.toString();
            router.replace(
                qs ? `/dashboard/qc-checklist?${qs}` : "/dashboard/qc-checklist",
                { scroll: false }
            );
        },
        [router, searchParams]
    );

    useEffect(() => {
        fetchPending();
        fetchAll();
    }, [fetchPending, fetchAll]);

    const filteredPending = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return pending.filter(
            (p) =>
                p.invoiceId.toLowerCase().includes(q) ||
                p.productName.toLowerCase().includes(q) ||
                p.suggestedBatchNumber.toLowerCase().includes(q)
        );
    }, [pending, searchQuery]);

    const filteredHistory = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return checklists.filter(
            (c) =>
                c.invoiceId.toLowerCase().includes(q) ||
                c.productName.toLowerCase().includes(q) ||
                c.batchNumber.toLowerCase().includes(q)
        );
    }, [checklists, searchQuery]);

    return (
        <div className="w-full space-y-5 p-2 sm:p-4">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    QC Checklist Pabrik
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Sebelum barang keluar pabrik, lakukan pemeriksaan kualitas.
                    Invoice yang sudah di-QC (lolos maupun tidak lolos) ada di{" "}
                    <strong>Riwayat QC</strong>. Hanya yang <strong>lolos QC</strong>{" "}
                    yang dapat dilanjutkan ke pengecekkan dan pengiriman.
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setTab("pending")}
                    className={`rounded-full px-4 py-2 text-sm font-medium ${
                        tab === "pending"
                            ? "bg-blue-900 text-white"
                            : "bg-slate-100 text-slate-700"
                    }`}
                >
                    Menunggu QC ({pending.length})
                </button>
                <button
                    type="button"
                    onClick={() => setTab("history")}
                    className={`rounded-full px-4 py-2 text-sm font-medium ${
                        tab === "history"
                            ? "bg-blue-900 text-white"
                            : "bg-slate-100 text-slate-700"
                    }`}
                >
                    Riwayat QC ({checklists.length})
                </button>
            </div>

            <SearchProducts
                placeholder="Cari invoice, produk, atau batch..."
                onSearch={setSearchQuery}
            />

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                    {error}
                </div>
            )}

            {loading && tab === "pending" && filteredPending.length === 0 ? (
                <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
                    Memuat daftar...
                </div>
            ) : tab === "pending" ? (
                <div className="space-y-3">
                    {filteredPending.length === 0 ? (
                        <p className="text-sm text-slate-500">
                            Tidak ada invoice yang menunggu QC.
                        </p>
                    ) : (
                        filteredPending.map((item) => (
                            <Link
                                key={item.invoiceId}
                                href={`/dashboard/qc-checklist/${encodeURIComponent(item.invoiceId)}?tab=pending`}
                                className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            {item.productName}
                                        </p>
                                        <p className="font-mono text-xs text-slate-500">
                                            {item.invoiceId}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-600">
                                            Batch disarankan:{" "}
                                            {item.suggestedBatchNumber} ·{" "}
                                            {item.labelCount} label
                                        </p>
                                    </div>
                                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
                                        Belum diisi
                                    </span>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredHistory.length === 0 ? (
                        <p className="text-sm text-slate-500">Belum ada riwayat QC.</p>
                    ) : (
                        filteredHistory.map((qc) => (
                            <Link
                                key={qc.id}
                                href={`/dashboard/qc-checklist/${encodeURIComponent(qc.invoiceId)}?tab=history`}
                                className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300"
                            >
                                <div className="flex flex-wrap justify-between gap-2">
                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            {qc.productName}
                                        </p>
                                        <p className="text-sm text-slate-600">
                                            Batch {qc.batchNumber} ·{" "}
                                            {qc.invoiceId}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {new Date(qc.createdAt).toLocaleString(
                                                "id-ID"
                                            )}
                                            {qc.checkerName && ` · ${qc.checkerName}`}
                                        </p>
                                    </div>
                                    <span
                                        className={`h-fit rounded-full px-3 py-1 text-xs font-medium ${
                                            qc.result === "PASSED"
                                                ? "bg-emerald-100 text-emerald-800"
                                                : "bg-red-100 text-red-800"
                                        }`}
                                    >
                                        {QC_RESULT_LABELS[qc.result]}
                                    </span>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
