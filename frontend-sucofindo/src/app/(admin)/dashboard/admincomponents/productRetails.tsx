"use client"

import Link from "next/link";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { IoChevronDown, IoLayersOutline } from "react-icons/io5";
import Pagination from "./Pagination";
import { Label, Product } from "@/app/type/types";
import { useProduct } from "@/app/hooks/useProduct";
import { getImageUrl } from "@/app/lib/path";
import {
    invoiceStatusClass,
    invoiceStatusLabel,
} from "@/app/lib/invoiceStatus";

type LabelShowsPageProps = {
    label: Label[];
    link: string;
    loading?: boolean;
};

type ProductGroup = {
    productId: number;
    product: Product | undefined;
    labels: Label[];
};

function getProductImageSrc(product?: Product | null) {
    const meta = product?.image?.[product.image.length - 1];
    return meta?.path ? getImageUrl(meta.path) : "/placeholder.png";
}

function getStatusSummary(labels: Label[]) {
    const counts: Record<string, number> = {};
    for (const lbl of labels) {
        counts[lbl.status] = (counts[lbl.status] ?? 0) + 1;
    }
    return Object.entries(counts);
}

function GroupCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex gap-4 p-4">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-slate-200" />
                <div className="flex flex-1 flex-col justify-center gap-2">
                    <div className="h-5 w-2/3 rounded-lg bg-slate-200" />
                    <div className="h-4 w-24 rounded bg-slate-100" />
                </div>
            </div>
        </div>
    );
}

const ProductRetailsPage: React.FC<LabelShowsPageProps> = ({
    label,
    link,
    loading = false,
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [expandedProductIds, setExpandedProductIds] = useState<Set<number>>(
        new Set()
    );
    const { fetchProducts, products } = useProduct();

    const productById = useMemo(() => {
        const map: Record<number, Product> = {};
        for (const p of products) {
            map[Number(p.id)] = p;
        }
        return map;
    }, [products]);

    const productGroups = useMemo((): ProductGroup[] => {
        const map = new Map<number, Label[]>();
        for (const lbl of label) {
            const pid = Number(lbl.productId);
            const list = map.get(pid) ?? [];
            list.push(lbl);
            map.set(pid, list);
        }
        return Array.from(map.entries())
            .map(([productId, labels]) => ({
                productId,
                product: productById[productId],
                labels: labels.sort(
                    (a, b) =>
                        new Date(b.updatedAt).getTime() -
                        new Date(a.updatedAt).getTime()
                ),
            }))
            .sort((a, b) => {
                const nameA = a.product?.name ?? "";
                const nameB = b.product?.name ?? "";
                return nameA.localeCompare(nameB, "id");
            });
    }, [label, productById]);

    const displayedGroups = productGroups.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
        setExpandedProductIds(new Set());
    }, [label]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const toggleGroup = (productId: number) => {
        setExpandedProductIds((prev) => {
            const next = new Set(prev);
            if (next.has(productId)) {
                next.delete(productId);
            } else {
                next.add(productId);
            }
            return next;
        });
    };

    return (
        <div className="flex w-full flex-col gap-4">
            {loading ? (
                Array.from({ length: Math.min(itemsPerPage, 5) }).map((_, i) => (
                    <GroupCardSkeleton key={i} />
                ))
            ) : (
                displayedGroups.map((group) => {
                    const productName = group.product?.name ?? "Produk";
                    const imageSrc = getProductImageSrc(group.product);
                    const isExpanded = expandedProductIds.has(group.productId);
                    const unitCount = group.labels.length;
                    const statusSummary = getStatusSummary(group.labels);

                    return (
                        <div
                            key={group.productId}
                            className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${
                                isExpanded
                                    ? "border-blue-200 shadow-md ring-1 ring-blue-100"
                                    : "border-slate-200 hover:border-slate-300 hover:shadow-md"
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => toggleGroup(group.productId)}
                                className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-slate-50/80 sm:p-5"
                                aria-expanded={isExpanded}
                            >
                                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                    <Image
                                        src={imageSrc}
                                        alt={productName}
                                        fill
                                        unoptimized
                                        className="object-cover"
                                        sizes="80px"
                                    />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                        Jenis barang
                                    </p>
                                    <h2 className="mt-0.5 truncate text-lg font-semibold text-slate-900">
                                        {productName}
                                    </h2>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-900">
                                            <IoLayersOutline
                                                className="h-3.5 w-3.5"
                                                aria-hidden
                                            />
                                            {unitCount} unit
                                        </span>
                                        {!isExpanded &&
                                            statusSummary
                                                .slice(0, 2)
                                                .map(([status, count]) => (
                                                    <span
                                                        key={status}
                                                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${invoiceStatusClass(status)}`}
                                                    >
                                                        {invoiceStatusLabel(status)}
                                                        {count > 1
                                                            ? ` (${count})`
                                                            : ""}
                                                    </span>
                                                ))}
                                    </div>
                                    <p className="mt-2 text-xs text-slate-500">
                                        {isExpanded
                                            ? "Ketuk untuk menutup daftar unit"
                                            : "Ketuk untuk melihat semua unit barang"}
                                    </p>
                                </div>
                                <IoChevronDown
                                    className={`h-6 w-6 shrink-0 text-slate-400 transition-transform duration-200 ${
                                        isExpanded ? "rotate-180" : ""
                                    }`}
                                    aria-hidden
                                />
                            </button>

                            {isExpanded && (
                                <div className="border-t border-slate-100 bg-slate-50/50 px-4 pb-4 pt-2 sm:px-5">
                                    <p className="mb-3 px-1 text-xs font-medium text-slate-600">
                                        Daftar unit ({unitCount})
                                    </p>
                                    <ul className="flex flex-col gap-2">
                                        {group.labels.map((lbl, index) => (
                                            <li key={lbl.id}>
                                                <Link
                                                    href={`/dashboard/${link}/${lbl.id}`}
                                                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-blue-200 hover:shadow"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-medium text-slate-900">
                                                            Unit #{index + 1}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-slate-500">
                                                            Diperbarui{" "}
                                                            {new Date(
                                                                lbl.updatedAt
                                                            ).toLocaleDateString(
                                                                "id-ID",
                                                                {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                }
                                                            )}
                                                        </p>
                                                    </div>
                                                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                                                        <span
                                                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${invoiceStatusClass(lbl.status)}`}
                                                        >
                                                            {invoiceStatusLabel(
                                                                lbl.status
                                                            )}
                                                        </span>
                                                        <span className="text-xs font-medium text-blue-900 hover:underline">
                                                            Lihat detail
                                                        </span>
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    );
                })
            )}

            {productGroups.length > 0 && !loading ? (
                <div className="mt-4 w-full">
                    <Pagination
                        totalItems={productGroups.length}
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
                <p className="py-6 text-center text-gray-500">
                    Tidak ada barang untuk filter ini.
                </p>
            ) : null}
        </div>
    );
};

export default ProductRetailsPage;
