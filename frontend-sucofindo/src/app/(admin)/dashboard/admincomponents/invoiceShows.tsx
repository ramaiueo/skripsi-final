"use client"

import Link from "next/link";
import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import axiosInstance from "@/app/lib/axiosInstance";
import { IoCubeOutline, IoLayersOutline } from "react-icons/io5";
import Pagination from "./Pagination";
import InvoiceActionModal from "./InvoiceActionModal";
import { Invoice, Product } from "@/app/type/types";
import BatchPdfDownloads, {
    normalizeInvoiceLabelIds,
} from "./BatchPdfDownloads";
import { useProduct } from "@/app/hooks/useProduct";
import { getImageUrl } from "@/app/lib/path";
import {
    invoiceStatusClass,
    invoiceStatusLabel,
} from "@/app/lib/invoiceStatus";

type InvoiceShowsPageProps = {
    invoice: Invoice[];
    showButton?: boolean;
    buttonText?: string;
    link: string;
    onButtonClick?: (invoiceId: string) => void;
    loading?: boolean;
};

function formatInvoiceDate(value: string) {
    try {
        return new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(new Date(value));
    } catch {
        return "";
    }
}

function getProductImageSrc(product?: Product | null) {
    const meta = product?.image?.[product.image.length - 1];
    return meta?.path ? getImageUrl(meta.path) : null;
}

function resolveDisplayTitle(inv: Invoice, product?: Product | null) {
    const rawTitle = inv.title?.trim();
    if (rawTitle && rawTitle.toLowerCase() !== "invoice") {
        return rawTitle;
    }
    return product?.name || rawTitle || "Invoice";
}

function InvoiceCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex gap-4 p-4">
                <div className="h-24 w-24 shrink-0 animate-pulse rounded-xl bg-slate-200" />
                <div className="flex flex-1 flex-col gap-2">
                    <div className="h-5 w-2/3 animate-pulse rounded-lg bg-slate-200" />
                    <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                    <div className="mt-1 h-6 w-28 animate-pulse rounded-full bg-slate-100" />
                </div>
            </div>
            <div className="h-14 animate-pulse border-t border-slate-100 bg-slate-50" />
        </div>
    );
}

const InvoiceShowsPage: React.FC<InvoiceShowsPageProps> = ({
    showButton = false,
    invoice,
    buttonText = "Aksi",
    link,
    onButtonClick,
    loading = false,
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [modalInvoice, setModalInvoice] = useState<string | null>(null);
    const { fetchProducts, products } = useProduct();
    const [productCache, setProductCache] = useState<Record<number, Product>>(
        {}
    );
    const [loadingProductIds, setLoadingProductIds] = useState<
        Record<number, boolean>
    >({});
    const fetchingProductIds = useRef(new Set<number>());
    const productCacheRef = useRef(productCache);
    productCacheRef.current = productCache;

    const displayedInvoices = invoice.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const displayedProductIdsKey = useMemo(
        () =>
            [
                ...new Set(displayedInvoices.map((inv) => inv.productId)),
            ]
                .sort((a, b) => a - b)
                .join(","),
        [displayedInvoices]
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [invoice]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        if (!products.length) return;
        setProductCache((prev) => {
            const next = { ...prev };
            let changed = false;
            for (const p of products) {
                const id = Number(p.id);
                if (!next[id]) {
                    next[id] = p;
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    }, [products]);

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (!token || !displayedProductIdsKey) return;

        const productIds = displayedProductIdsKey
            .split(",")
            .map((id) => Number(id))
            .filter((id) => Number.isFinite(id));

        const missingIds = productIds.filter(
            (id) =>
                !productCacheRef.current[id] &&
                !fetchingProductIds.current.has(id)
        );

        if (missingIds.length === 0) return;

        let cancelled = false;

        for (const productId of missingIds) {
            fetchingProductIds.current.add(productId);
        }
        setLoadingProductIds((prev) => {
            const next = { ...prev };
            for (const id of missingIds) next[id] = true;
            return next;
        });

        void (async () => {
            const results = await Promise.all(
                missingIds.map(async (productId) => {
                    try {
                        const res = await axiosInstance.get<Product>(
                            `${process.env.NEXT_PUBLIC_API_URL}/products/${productId}`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        );
                        return { productId, product: res.data };
                    } catch {
                        return null;
                    } finally {
                        fetchingProductIds.current.delete(productId);
                    }
                })
            );

            if (cancelled) return;

            setProductCache((prev) => {
                const next = { ...prev };
                let changed = false;
                for (const item of results) {
                    if (item && !next[item.productId]) {
                        next[item.productId] = item.product;
                        changed = true;
                    }
                }
                return changed ? next : prev;
            });
            setLoadingProductIds((prev) => {
                const next = { ...prev };
                for (const id of missingIds) delete next[id];
                return next;
            });
        })();

        return () => {
            cancelled = true;
        };
    }, [displayedProductIdsKey]);

    return (
        <div className="flex w-full flex-col gap-4">
            {loading ? (
                Array.from({ length: Math.min(itemsPerPage, 5) }).map((_, i) => (
                    <InvoiceCardSkeleton key={i} />
                ))
            ) : (
                displayedInvoices.map((inv) => {
                    const product = productCache[inv.productId];
                    const productImageSrc = getProductImageSrc(product);
                    const imageLoading = !!loadingProductIds[inv.productId];
                    const labelCount =
                        normalizeInvoiceLabelIds(inv.labelIds).length;
                    const displayTitle = resolveDisplayTitle(inv, product);
                    const createdLabel = inv.createdAt
                        ? formatInvoiceDate(inv.createdAt)
                        : "";

                    return (
                        <article
                            key={inv.id}
                            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md"
                        >
                            <Link
                                href={`/dashboard/${link}/${inv.id}`}
                                className="flex gap-4 p-4 sm:gap-5 sm:p-5"
                            >
                                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-gradient-to-b from-slate-50 to-white shadow-inner sm:h-28 sm:w-28">
                                    {imageLoading ? (
                                        <div className="absolute inset-0 animate-pulse bg-slate-200" />
                                    ) : productImageSrc ? (
                                        <Image
                                            src={productImageSrc}
                                            alt={
                                                product?.name ??
                                                displayTitle
                                            }
                                            fill
                                            sizes="112px"
                                            className="object-contain p-2"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400">
                                            <IoCubeOutline className="h-8 w-8" />
                                            <span className="text-[10px] font-medium">
                                                Tanpa gambar
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <h2 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 sm:text-lg">
                                            {displayTitle}
                                        </h2>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${invoiceStatusClass(inv.status)}`}
                                        >
                                            {invoiceStatusLabel(inv.status)}
                                        </span>
                                    </div>

                                    <p className="mt-1 truncate font-mono text-xs text-slate-500">
                                        {inv.id}
                                    </p>

                                    {inv.description?.trim() && (
                                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                                            {inv.description}
                                        </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
                                            <IoLayersOutline className="h-3.5 w-3.5" />
                                            {labelCount} Label
                                        </span>
                                        {createdLabel && (
                                            <span className="text-xs text-slate-500">
                                                {createdLabel}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Link>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
                                <Link
                                    href={`/dashboard/${link}/${inv.id}`}
                                    className="text-sm font-semibold text-blue-900 hover:underline"
                                >
                                    Lihat detail transaksi
                                </Link>
                                <div className="flex flex-wrap items-center gap-2">
                                    <BatchPdfDownloads
                                        invoiceId={inv.id}
                                        labelIds={normalizeInvoiceLabelIds(
                                            inv.labelIds
                                        )}
                                        layout="inline"
                                    />
                                    {showButton && (
                                        <button
                                            type="button"
                                            className="cursor-pointer rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
                                            onClick={() =>
                                                setModalInvoice(inv.id)
                                            }
                                        >
                                            {buttonText}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })
            )}

            <InvoiceActionModal
                isOpen={!!modalInvoice}
                title="Konfirmasi Permintaan"
                message={`Apakah Anda yakin untuk menerima invoice ${modalInvoice}?`}
                confirmText="Terima"
                cancelText="Batal"
                onConfirm={() => {
                    if (modalInvoice && onButtonClick) {
                        onButtonClick(modalInvoice);
                    }
                    setModalInvoice(null);
                }}
                onCancel={() => setModalInvoice(null)}
            />

            {invoice.length > 0 && !loading ? (
                <div className="mt-4 w-full">
                    <Pagination
                        totalItems={invoice.length}
                        itemsPerPage={itemsPerPage}
                        currentPage={currentPage}
                        onPageChange={(page) => setCurrentPage(page)}
                        onItemsPerPageChange={(items) => {
                            setItemsPerPage(items);
                            setCurrentPage(1);
                        }}
                    />
                </div>
            ) : !loading ? (
                <p className="py-8 text-center text-slate-500">
                    Tidak ada invoice untuk kategori ini.
                </p>
            ) : null}
        </div>
    );
};

export default InvoiceShowsPage;
