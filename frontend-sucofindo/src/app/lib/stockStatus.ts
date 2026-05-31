export type StockStatus = "aman" | "menipis" | "kritis"

export function resolveStockStatus(
    quantity: number,
    minimumStock: number,
    maximumStock?: number | null
): StockStatus {
    if (quantity <= minimumStock) return "kritis"

    if (maximumStock != null && maximumStock > 0) {
        const threshold = Math.ceil(maximumStock * 0.2)
        if (quantity <= threshold) return "menipis"
    } else if (quantity <= minimumStock + Math.ceil(minimumStock * 0.2)) {
        return "menipis"
    }

    return "aman"
}

export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
    aman: "Aman",
    menipis: "Menipis",
    kritis: "Kritis",
}

export const STOCK_STATUS_CLASS: Record<StockStatus, string> = {
    aman: "bg-emerald-100 text-emerald-800 border-emerald-200",
    menipis: "bg-amber-100 text-amber-800 border-amber-200",
    kritis: "bg-red-100 text-red-800 border-red-200",
}
