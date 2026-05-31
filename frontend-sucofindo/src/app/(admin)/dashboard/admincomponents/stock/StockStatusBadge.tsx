import type { StockStatus } from "@/app/type/types"
import {
    STOCK_STATUS_CLASS,
    STOCK_STATUS_LABEL,
} from "@/app/lib/stockStatus"

export default function StockStatusBadge({
    status,
    className = "",
}: {
    status: StockStatus
    className?: string
}) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STOCK_STATUS_CLASS[status]} ${className}`}
        >
            {STOCK_STATUS_LABEL[status]}
        </span>
    )
}
