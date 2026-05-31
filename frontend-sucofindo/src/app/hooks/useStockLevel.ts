import { useCallback, useState } from "react"
import axios from "axios"
import axiosInstance from "../lib/axiosInstance"
import type { StockHistory, StockLevel } from "../type/types"

const API_URL = process.env.NEXT_PUBLIC_API_URL

function normalizeList<T>(payload: unknown): T[] {
    if (Array.isArray(payload)) return payload as T[]
    if (
        payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { data?: T[] }).data)
    ) {
        return (payload as { data: T[] }).data
    }
    return []
}

export function useStockLevel() {
    const [stockLevels, setStockLevels] = useState<StockLevel[]>([])
    const [stockHistory, setStockHistory] = useState<StockHistory[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchStockLevels = useCallback(async (companyId?: string) => {
        try {
            setLoading(true)
            setError(null)

            const token = localStorage.getItem("access_token")
            if (!token) {
                setStockLevels([])
                return
            }

            const url = companyId
                ? `${API_URL}/stock-level/${companyId}`
                : `${API_URL}/stock-level`

            const res = await axiosInstance.get(url, {
                headers: { Authorization: `Bearer ${token}` },
            })

            setStockLevels(normalizeList<StockLevel>(res.data))
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Gagal memuat data stok"
            setError(
                (err as { response?: { data?: { message?: string } } })?.response
                    ?.data?.message || message
            )
            setStockLevels([])
        } finally {
            setLoading(false)
        }
    }, [])

    const fetchStockHistory = useCallback(
        async (companyId: string, productId?: number) => {
            try {
                setLoading(true)
                setError(null)

                const token = localStorage.getItem("access_token")
                if (!token) {
                    setStockHistory([])
                    return
                }

                const query = productId ? `?productId=${productId}` : ""
                const res = await axiosInstance.get(
                    `${API_URL}/stock-level/${companyId}/history${query}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                )

                setStockHistory(normalizeList<StockHistory>(res.data))
            } catch (err: unknown) {
                setError(
                    (err as { response?: { data?: { message?: string } } })
                        ?.response?.data?.message || "Gagal memuat riwayat stok"
                )
                setStockHistory([])
            } finally {
                setLoading(false)
            }
        },
        []
    )

    const setMinimumStock = useCallback(
        async (payload: {
            productId: number
            minimumStock: number
            maximumStock?: number
        }) => {
            const token = localStorage.getItem("access_token")
            if (!token) throw new Error("Token tidak ditemukan")

            const res = await axios.patch(
                `${API_URL}/stock-level/set-minimum`,
                payload,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            )

            return res.data as StockLevel
        },
        []
    )

    const syncFromLabels = useCallback(async () => {
        const token = localStorage.getItem("access_token")
        if (!token) throw new Error("Token tidak ditemukan")

        const res = await axios.post(
            `${API_URL}/stock-level/sync-from-labels`,
            {},
            {
                headers: { Authorization: `Bearer ${token}` },
            }
        )

        return res.data as {
            companyId: string
            totalLabelsCounted: number
            productsUpdated: number
            data: StockLevel[]
        }
    }, [])

    return {
        stockLevels,
        stockHistory,
        loading,
        error,
        fetchStockLevels,
        fetchStockHistory,
        setMinimumStock,
        syncFromLabels,
    }
}
