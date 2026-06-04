"use client";

import { useEffect, useMemo, useState } from "react";
import {
    IoAdd,
    IoGitNetwork,
    IoTrashOutline,
    IoArrowForward,
    IoArrowBack,
} from "react-icons/io5";
import { useSupplyChain } from "@/app/hooks/useSupplyChain";
import { useCompany } from "@/app/hooks/useCompany";
import { Company, CompanyType } from "@/app/type/types";
import { extractApiMessage } from "@/app/lib/apiError";
import ErrorPopUpModal from "../../admincomponents/ErrorPopUpModal";

const TYPE_LABEL: Record<string, string> = {
    FACTORY: "Pabrik",
    DISTRIBUTOR: "Distributor",
    AGENT: "Agen",
    RETAIL: "Retail",
};

const DOWNSTREAM_HINT: Record<string, string> = {
    FACTORY: "Tambahkan distributor resmi yang boleh menerima kiriman dari pabrik ini.",
    DISTRIBUTOR: "Tambahkan agen dalam rantai merek distributor ini.",
    AGENT: "Tambahkan retail yang dilayani agen ini.",
    RETAIL: "Retail adalah ujung rantai — tidak ada mitra downstream.",
};

type Props = {
    companyId: string;
    companyName?: string;
    companyType?: string;
};

export default function SupplyChainPartnersPanel({
    companyId,
    companyName,
    companyType,
}: Props) {
    const {
        overview,
        loading,
        error,
        fetchOverview,
        addPartner,
        removePartner,
        setError,
    } = useSupplyChain(companyId);
    const { companies, fetchCompanies } = useCompany();
    const [selectedChildId, setSelectedChildId] = useState("");
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [removingChildId, setRemovingChildId] = useState<string | null>(null);

    useEffect(() => {
        fetchOverview();
    }, [fetchOverview]);

    useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    const expectedType = overview?.expectedDownstreamType ?? null;

    const candidatePartners = useMemo(() => {
        if (!expectedType) return [];
        const linked = new Set(
            overview?.downstream.map((p) => p.id) ?? []
        );
        return companies.filter(
            (c: Company) =>
                c.companyType === expectedType &&
                c.id !== companyId &&
                !linked.has(c.id)
        );
    }, [companies, expectedType, overview?.downstream, companyId]);

    const handleAdd = async () => {
        if (!selectedChildId) {
            setErrorMessage("Pilih mitra terlebih dahulu.");
            setShowError(true);
            return;
        }
        try {
            await addPartner(selectedChildId);
            setSelectedChildId("");
        } catch (err: unknown) {
            setErrorMessage(extractApiMessage(err, "Gagal menambah mitra"));
            setShowError(true);
        }
    };

    const handleRemove = async (childId: string, childName: string) => {
        const ok = window.confirm(
            `Hapus mitra "${childName}" dari rantai ${overview?.companyName ?? companyName}?`
        );
        if (!ok) return;
        try {
            setRemovingChildId(childId);
            await removePartner(childId);
        } catch (err: unknown) {
            setErrorMessage(extractApiMessage(err, "Gagal menghapus mitra"));
            setShowError(true);
        } finally {
            setRemovingChildId(null);
        }
    };

    const displayName = overview?.companyName ?? companyName ?? "Company";
    const displayType = overview?.companyType ?? companyType ?? "";

    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3 mb-5 pb-4 border-b border-slate-100">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-cyan-700 text-white shadow-md">
                    <IoGitNetwork className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-800">
                        Rantai Supply Chain (Mitra)
                    </h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                        Atur perusahaan yang boleh menerima barang setelah{" "}
                        <span className="font-semibold text-slate-700">
                            {displayName}
                        </span>
                        {displayType && (
                            <>
                                {" "}
                                (
                                {TYPE_LABEL[displayType] ?? displayType})
                            </>
                        )}
                        .
                    </p>
                </div>
            </div>

            {error && !loading && (
                <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                    {error}
                    <button
                        type="button"
                        className="ml-2 font-semibold underline"
                        onClick={() => {
                            setError(null);
                            fetchOverview();
                        }}
                    >
                        Coba lagi
                    </button>
                </p>
            )}

            {overview && overview.upstream.length > 0 && (
                <div className="mb-6">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                        Mitra upstream (pengirim ke company ini)
                    </p>
                    <ul className="space-y-2">
                        {overview.upstream.map((p) => (
                            <li
                                key={p.linkId}
                                className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm"
                            >
                                <IoArrowBack className="h-4 w-4 shrink-0 text-slate-400" />
                                <span className="font-medium text-slate-800">
                                    {p.name}
                                </span>
                                <span className="ml-auto text-xs text-slate-500">
                                    {TYPE_LABEL[p.companyType] ??
                                        p.companyType}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
                    Mitra downstream (penerima dari company ini)
                </p>
                {loading && !overview ? (
                    <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                ) : overview?.downstream.length ? (
                    <ul className="space-y-2">
                        {overview.downstream.map((p) => (
                            <li
                                key={p.linkId}
                                className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3 py-2.5"
                            >
                                <IoArrowForward className="h-4 w-4 shrink-0 text-blue-600" />
                                <span className="text-sm font-medium text-slate-800">
                                    {p.name}
                                </span>
                                <span className="text-xs text-slate-500">
                                    {TYPE_LABEL[p.companyType] ??
                                        p.companyType}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemove(p.id, p.name)
                                    }
                                    disabled={removingChildId === p.id}
                                    className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                >
                                    <IoTrashOutline className="h-3.5 w-3.5" />
                                    {removingChildId === p.id
                                        ? "..."
                                        : "Hapus"}
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                        Belum ada mitra downstream. Tambahkan mitra agar role
                        distributor/agen bisa memilih tujuan pengiriman.
                    </p>
                )}
            </div>

            {expectedType ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-sm text-slate-600 mb-3">
                        {DOWNSTREAM_HINT[displayType] ??
                            `Tambahkan mitra bertipe ${TYPE_LABEL[expectedType]}.`}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <select
                            value={selectedChildId}
                            onChange={(e) =>
                                setSelectedChildId(e.target.value)
                            }
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                            <option value="">
                                Pilih {TYPE_LABEL[expectedType]} mitra…
                            </option>
                            {candidatePartners.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={loading || !selectedChildId}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 shrink-0"
                        >
                            <IoAdd className="h-4 w-4" />
                            Tambah mitra
                        </button>
                    </div>
                    {candidatePartners.length === 0 && (
                        <p className="mt-2 text-xs text-amber-700">
                            Semua {TYPE_LABEL[expectedType]} sudah terhubung
                            atau belum ada company tipe tersebut. Buat company
                            baru lewat menu Tambah Company.
                        </p>
                    )}
                </div>
            ) : (
                <p className="text-sm text-slate-500 rounded-xl bg-slate-50 px-4 py-3 border border-slate-100">
                    {DOWNSTREAM_HINT.RETAIL}
                </p>
            )}

            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Rantai supply chain"
                message={errorMessage}
            />
        </section>
    );
}
