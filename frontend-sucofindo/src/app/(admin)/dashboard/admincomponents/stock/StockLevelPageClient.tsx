"use client"

import { useEffect, useMemo, useState } from "react"
import { useStockLevel } from "@/app/hooks/useStockLevel"
import StockStatusBadge from "./StockStatusBadge"

export default function StockLevelPageClient() {
    const [companyId, setCompanyId] = useState<string>("")
    const [subRole, setSubRole] = useState<string>("")
    const [selectedProductId, setSelectedProductId] = useState<number | "all">(
        "all"
    )
    const [minimumDraft, setMinimumDraft] = useState<Record<number, string>>(
        {}
    )
    const [maximumDraft, setMaximumDraft] = useState<Record<number, string>>(
        {}
    )
    const [savingProductId, setSavingProductId] = useState<number | null>(null)
    const [syncing, setSyncing] = useState(false)
    const [syncMessage, setSyncMessage] = useState<string | null>(null)

    const {
        stockLevels,
        stockHistory,
        loading,
        error,
        fetchStockLevels,
        fetchStockHistory,
        setMinimumStock,
        syncFromLabels,
    } = useStockLevel()

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (!userStr) return
        const user = JSON.parse(userStr)
        if (user?.companyId) {
            setCompanyId(user.companyId)
            setSubRole(user.subRole ?? "")
        }
    }, [])

    useEffect(() => {
        if (!companyId) return
        fetchStockLevels(companyId)
        fetchStockHistory(
            companyId,
            selectedProductId === "all" ? undefined : selectedProductId
        )
    }, [companyId, selectedProductId, fetchStockLevels, fetchStockHistory])

    useEffect(() => {
        const nextMin: Record<number, string> = {}
        const nextMax: Record<number, string> = {}
        stockLevels.forEach((item) => {
            nextMin[item.productId] = String(item.minimumStock)
            nextMax[item.productId] =
                item.maximumStock != null ? String(item.maximumStock) : ""
        })
        setMinimumDraft(nextMin)
        setMaximumDraft(nextMax)
    }, [stockLevels])

    const filteredHistory = useMemo(() => {
        if (selectedProductId === "all") return stockHistory
        return stockHistory.filter((item) => item.productId === selectedProductId)
    }, [stockHistory, selectedProductId])

    const handleSaveMinimum = async (productId: number) => {
        const minimumStock = Number(minimumDraft[productId])
        const maximumRaw = maximumDraft[productId]?.trim()
        const maximumStock = maximumRaw ? Number(maximumRaw) : undefined

        if (Number.isNaN(minimumStock) || minimumStock < 0) return

        try {
            setSavingProductId(productId)
            await setMinimumStock({ productId, minimumStock, maximumStock })
            await fetchStockLevels(companyId)
        } finally {
            setSavingProductId(null)
        }
    }

    const handleSyncFromLabels = async () => {
        if (!companyId) return
        try {
            setSyncing(true)
            setSyncMessage(null)
            const result = await syncFromLabels()
            setSyncMessage(
                `Sinkronisasi selesai: ${result.totalLabelsCounted} label QR dihitung, ${result.productsUpdated} produk diperbarui.`
            )
            await fetchStockLevels(companyId)
            await fetchStockHistory(
                companyId,
                selectedProductId === "all" ? undefined : selectedProductId
            )
        } catch (err: unknown) {
            setSyncMessage(
                (err as { response?: { data?: { message?: string } } })?.response
                    ?.data?.message || "Gagal sinkronisasi stok dari label"
            )
        } finally {
            setSyncing(false)
        }
    }

    const canEditMinimum = subRole === "ADMIN"

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-sm font-medium uppercase tracking-widest text-blue-900">
                        Inventory Management
                    </p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-900 sm:text-3xl">
                        Stok Barang
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-600">
                        Stok per produk dalam satuan pcs. Perubahan dari
                        laporan return, penolakan return, dan penerimaan di
                        pabrik tercatat otomatis di riwayat dengan keterangan
                        jelas. Gunakan sinkronisasi untuk menyelaraskan jumlah
                        stok dengan label/QR (termasuk barang yang sedang
                        proses return).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleSyncFromLabels}
                    disabled={syncing || !companyId}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-blue-900 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                    {syncing ? "Menyinkronkan…" : "Sinkronkan dari QR existing"}
                </button>
            </div>

            {syncMessage && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                    {syncMessage}
                </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="product-filter" className="text-sm text-slate-600">
                    Filter produk
                </label>
                <select
                    id="product-filter"
                    value={selectedProductId === "all" ? "all" : String(selectedProductId)}
                    onChange={(e) =>
                        setSelectedProductId(
                            e.target.value === "all"
                                ? "all"
                                : Number(e.target.value)
                        )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                    <option value="all">Semua produk</option>
                    {stockLevels.map((item) => (
                        <option key={item.productId} value={item.productId}>
                            {item.productName ?? `Produk #${item.productId}`}
                        </option>
                    ))}
                </select>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                            <tr>
                                <th className="px-4 py-3 font-medium">Produk</th>
                                <th className="px-4 py-3 font-medium">Stok (pcs)</th>
                                <th className="px-4 py-3 font-medium">Minimum</th>
                                <th className="px-4 py-3 font-medium">Maksimum</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                {canEditMinimum && (
                                    <th className="px-4 py-3 font-medium">Aksi</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {loading && stockLevels.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={canEditMinimum ? 6 : 5}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Memuat data stok…
                                    </td>
                                </tr>
                            ) : stockLevels.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={canEditMinimum ? 6 : 5}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        Belum ada data stok. Klik
                                        &quot;Sinkronkan dari QR existing&quot;
                                        untuk mengisi dari label yang sudah ada,
                                        atau generate label/scan barang baru.
                                    </td>
                                </tr>
                            ) : (
                                stockLevels
                                    .filter((item) =>
                                        selectedProductId === "all"
                                            ? true
                                            : item.productId === selectedProductId
                                    )
                                    .map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-100 last:border-0"
                                        >
                                            <td className="px-4 py-3 font-medium text-slate-900">
                                                {item.productName ??
                                                    `Produk #${item.productId}`}
                                            </td>
                                            <td className="px-4 py-3">
                                                {item.quantity}
                                            </td>
                                            <td className="px-4 py-3">
                                                {canEditMinimum ? (
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        value={
                                                            minimumDraft[
                                                                item.productId
                                                            ] ?? item.minimumStock
                                                        }
                                                        onChange={(e) =>
                                                            setMinimumDraft(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [item.productId]:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            )
                                                        }
                                                        className="w-20 rounded border border-slate-300 px-2 py-1"
                                                    />
                                                ) : (
                                                    item.minimumStock
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {canEditMinimum ? (
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        value={
                                                            maximumDraft[
                                                                item.productId
                                                            ] ?? ""
                                                        }
                                                        onChange={(e) =>
                                                            setMaximumDraft(
                                                                (prev) => ({
                                                                    ...prev,
                                                                    [item.productId]:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            )
                                                        }
                                                        placeholder="—"
                                                        className="w-24 rounded border border-slate-300 px-2 py-1"
                                                    />
                                                ) : (
                                                    item.maximumStock ?? "—"
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StockStatusBadge
                                                    status={item.status}
                                                />
                                            </td>
                                            {canEditMinimum && (
                                                <td className="px-4 py-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleSaveMinimum(
                                                                item.productId
                                                            )
                                                        }
                                                        disabled={
                                                            savingProductId ===
                                                            item.productId
                                                        }
                                                        className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                                                    >
                                                        Simpan
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div>
                <h2 className="text-lg font-semibold text-slate-900">
                    Riwayat Perubahan Stok
                </h2>
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Waktu
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Produk
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Perubahan
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Stok setelah
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Keterangan
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHistory.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-slate-500"
                                        >
                                            Belum ada riwayat perubahan stok.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredHistory.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-slate-100 last:border-0"
                                        >
                                            <td className="px-4 py-3 text-slate-600">
                                                {new Date(
                                                    item.createdAt
                                                ).toLocaleString("id-ID", {
                                                    dateStyle: "medium",
                                                    timeStyle: "short",
                                                })}
                                            </td>
                                            <td className="px-4 py-3">
                                                {item.productName ??
                                                    `Produk #${item.productId}`}
                                            </td>
                                            <td
                                                className={`px-4 py-3 font-medium ${
                                                    item.changeAmount >= 0
                                                        ? "text-emerald-700"
                                                        : "text-red-700"
                                                }`}
                                            >
                                                {item.changeAmount >= 0 ? "+" : ""}
                                                {item.changeAmount} pcs
                                            </td>
                                            <td className="px-4 py-3">
                                                {item.quantityAfter} pcs
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                {item.reason}
                                                {item.labelId
                                                    ? ` · ${item.labelId}`
                                                    : ""}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}
