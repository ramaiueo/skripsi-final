"use client"

import { useEffect, useMemo, useState } from "react"
import {
    IoBagCheckOutline,
    IoCashOutline,
    IoQrCodeOutline,
    IoReceiptOutline,
    IoWalletOutline,
} from "react-icons/io5"
import Pagination from "../../admincomponents/Pagination"
import { usePenjualan } from "@/app/hooks/usePenjualan"
import { useProduct } from "@/app/hooks/useProduct"
import { Penjualan, Product } from "@/app/type/types"

const PAYMENT_META: Record<
    string,
    { label: string; className: string; icon: typeof IoCashOutline }
> = {
    CASH: {
        label: "Tunai",
        className: "bg-emerald-50 text-emerald-800 border-emerald-200",
        icon: IoCashOutline,
    },
    QRIS: {
        label: "QRIS",
        className: "bg-violet-50 text-violet-800 border-violet-200",
        icon: IoQrCodeOutline,
    },
    TRANSFER: {
        label: "Transfer",
        className: "bg-blue-50 text-blue-800 border-blue-200",
        icon: IoWalletOutline,
    },
}

type LineItem = {
    name: string
    qty: number
    unitPrice: number
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value)
}

function formatDate(date: string) {
    return new Date(date).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
    })
}

function shortTransactionId(id: string) {
    return id.length > 8 ? id.slice(-8).toUpperCase() : id.toUpperCase()
}

function buildProductByLabelId(products: Product[]) {
    const map: Record<string, { name: string; price: number }> = {}
    for (const p of products) {
        const price = Number(p.price) || 0
        const labels = p.labels ?? []
        for (const lbl of labels) {
            const id = typeof lbl === "string" ? lbl : lbl.id
            if (id) map[id] = { name: p.name, price }
        }
    }
    return map
}

function groupLineItems(
    labelIds: string[],
    productByLabelId: Record<string, { name: string; price: number }>
): LineItem[] {
    const map = new Map<string, LineItem>()
    for (const labelId of labelIds) {
        const product = productByLabelId[labelId]
        if (!product) continue
        const existing = map.get(product.name)
        if (existing) {
            existing.qty += 1
        } else {
            map.set(product.name, {
                name: product.name,
                qty: 1,
                unitPrice: product.price,
            })
        }
    }
    return Array.from(map.values())
}

function SaleCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex justify-between gap-4">
                <div className="h-5 w-32 rounded-lg bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-100" />
            </div>
            <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-4/5 rounded bg-slate-100" />
            </div>
            <div className="mt-4 h-10 rounded-xl bg-slate-100" />
        </div>
    )
}

function EmptySales() {
    return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-14 text-center">
            <IoBagCheckOutline
                className="h-12 w-12 text-slate-300"
                aria-hidden
            />
            <p className="mt-4 text-base font-semibold text-slate-700">
                Belum ada penjualan
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
                Transaksi yang Anda catat lewat Penjualan Baru akan muncul di
                sini.
            </p>
        </div>
    )
}

const HistoryPenjualan = () => {
    const { fetchHistories, histories, loading } = usePenjualan()
    const { fetchProducts, products } = useProduct()
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(10)

    const productByLabelId = useMemo(
        () => buildProductByLabelId(products),
        [products]
    )

    const productsReady = products.length > 0

    useEffect(() => {
        fetchHistories()
        fetchProducts()
    }, [fetchHistories, fetchProducts])

    useEffect(() => {
        setCurrentPage(1)
    }, [histories.length])

    const displayedHistories = histories.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    const totalRevenue = useMemo(
        () => histories.reduce((sum, h) => sum + h.totalHarga, 0),
        [histories]
    )

    const showSkeleton = loading && histories.length === 0

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2 text-blue-900">
                            <IoReceiptOutline className="h-5 w-5" aria-hidden />
                            <h2 className="text-lg font-semibold text-slate-900">
                                Riwayat penjualan
                            </h2>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            Daftar transaksi yang sudah tercatat di toko Anda
                        </p>
                    </div>
                    {histories.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-right">
                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                                Total omzet
                            </p>
                            <p className="text-sm font-bold text-blue-900">
                                {formatCurrency(totalRevenue)}
                            </p>
                            <p className="text-xs text-slate-500">
                                {histories.length} transaksi
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="p-5 sm:p-6">
                {showSkeleton ? (
                    <div className="space-y-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <SaleCardSkeleton key={i} />
                        ))}
                    </div>
                ) : histories.length === 0 ? (
                    <EmptySales />
                ) : (
                    <div className="space-y-4">
                        {displayedHistories.map((history: Penjualan) => {
                            const lineItems = groupLineItems(
                                history.labelIds,
                                productByLabelId
                            )
                            const payment =
                                PAYMENT_META[history.paymentMethod] ??
                                PAYMENT_META.CASH
                            const PaymentIcon = payment.icon
                            const itemCount = history.labelIds.length
                            const detailsLoading =
                                !productsReady && lineItems.length === 0

                            return (
                                <article
                                    key={history.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                                Transaksi
                                            </p>
                                            <p className="font-mono text-sm font-semibold text-slate-800">
                                                #{shortTransactionId(history.id)}
                                            </p>
                                        </div>
                                        <time
                                            dateTime={history.createdAt}
                                            className="text-sm text-slate-600"
                                        >
                                            {formatDate(history.createdAt)}
                                        </time>
                                    </div>

                                    <div className="px-4 py-4 sm:px-5">
                                        {detailsLoading ? (
                                            <p className="text-sm text-slate-500">
                                                Memuat detail produk...
                                            </p>
                                        ) : lineItems.length === 0 ? (
                                            <p className="text-sm text-slate-500">
                                                {itemCount} unit terjual
                                            </p>
                                        ) : (
                                            <ul className="divide-y divide-slate-100">
                                                {lineItems.map((item) => (
                                                    <li
                                                        key={item.name}
                                                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-slate-900">
                                                                {item.name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {item.qty}{" "}
                                                                {item.qty === 1
                                                                    ? "unit"
                                                                    : "unit"}{" "}
                                                                ×{" "}
                                                                {formatCurrency(
                                                                    item.unitPrice
                                                                )}
                                                            </p>
                                                        </div>
                                                        <p className="shrink-0 text-sm font-semibold text-slate-800">
                                                            {formatCurrency(
                                                                item.unitPrice *
                                                                    item.qty
                                                            )}
                                                        </p>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-4 py-3 sm:px-5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${payment.className}`}
                                        >
                                            <PaymentIcon
                                                className="h-3.5 w-3.5"
                                                aria-hidden
                                            />
                                            {payment.label}
                                        </span>
                                        <div className="text-right">
                                            <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                                                Total bayar
                                            </p>
                                            <p className="text-lg font-bold text-blue-900">
                                                {formatCurrency(
                                                    history.totalHarga
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                )}

                {histories.length > 0 && !showSkeleton && (
                    <div className="mt-6 border-t border-slate-100 pt-4">
                        <Pagination
                            totalItems={histories.length}
                            itemsPerPage={itemsPerPage}
                            currentPage={currentPage}
                            onPageChange={(page) => setCurrentPage(page)}
                            onItemsPerPageChange={(items) => {
                                setItemsPerPage(items)
                                setCurrentPage(1)
                            }}
                        />
                    </div>
                )}
            </div>
        </section>
    )
}

export default HistoryPenjualan
