"use client"

import Link from "next/link"
import { useEffect } from "react"
import { IoCubeOutline } from "react-icons/io5"
import { useStockLevel } from "@/app/hooks/useStockLevel"
import type { StockStatus } from "@/app/type/types"
import StockStatusBadge from "./StockStatusBadge"

const STATUS_PRIORITY: Record<StockStatus, number> = {
    kritis: 3,
    menipis: 2,
    aman: 1,
}

function worstStatus(levels: { status: StockStatus }[]): StockStatus {
    if (levels.length === 0) return "aman"
    return levels.reduce((worst, item) =>
        STATUS_PRIORITY[item.status] > STATUS_PRIORITY[worst] ? item.status : worst
    , "aman" as StockStatus)
}

export default function DashboardStockSummary({
    companyId,
}: {
    companyId: string
}) {
    const { fetchStockLevels, stockLevels, loading } = useStockLevel()

    useEffect(() => {
        if (companyId) fetchStockLevels(companyId)
    }, [companyId, fetchStockLevels])

    const totalQty = stockLevels.reduce((sum, item) => sum + item.quantity, 0)
    const overallStatus = worstStatus(stockLevels)
    const criticalCount = stockLevels.filter(
        (item) => item.status === "kritis"
    ).length

    return (
        <Link
            href="/dashboard/stok-barang"
            className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50/30"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-900">
                        <IoCubeOutline className="h-5 w-5" aria-hidden />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-slate-500">
                            Inventory Management
                        </p>
                        <p className="text-2xl font-semibold text-slate-900">
                            {loading ? "…" : `${totalQty} pcs`}
                        </p>
                    </div>
                </div>
                {!loading && <StockStatusBadge status={overallStatus} />}
            </div>
            <p className="mt-3 text-sm text-slate-600">
                {stockLevels.length} produk tercatat
                {criticalCount > 0
                    ? ` · ${criticalCount} produk stok kritis`
                    : ""}
            </p>
        </Link>
    )
}
