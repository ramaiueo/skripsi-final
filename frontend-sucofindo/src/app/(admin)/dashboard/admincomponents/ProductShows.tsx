"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
    IoPrintOutline,
    IoTimeOutline,
    IoCubeOutline,
} from "react-icons/io5";
import Pagination from "./Pagination";
import { Product } from "@/app/type/types";
import { getImageUrl } from "@/app/lib/path";
import { getCategoryLabel } from "@/app/lib/categoryLabels";

type ProductShowsProps = {
    title: string;
    products: Product[];
    limit?: number;
    defaultItemsPerPage?: number;
    loading?: boolean;
    /** Highlight section (e.g. Recently Printed) */
    featured?: boolean;
    categoryLabelMap?: Record<string, string>;
};

function formatIdr(price: string) {
    const n = Number(price);
    if (Number.isNaN(n)) return null;
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(n);
}

function ProductCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="h-52 animate-pulse bg-slate-200" />
            <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded-lg bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
                <div className="h-10 w-32 animate-pulse rounded-xl bg-slate-200" />
            </div>
        </div>
    );
}

function ProductCard({
    product,
    featured = false,
    categoryLabelMap,
}: {
    product: Product;
    featured?: boolean;
    categoryLabelMap?: Record<string, string>;
}) {
    const imageMeta = product.image[product.image.length - 1];
    const batchCount = product.invoice?.length ?? 0;
    const priceLabel = formatIdr(product.price);

    return (
        <Link
            href={`/dashboard/print-label/${product.id}`}
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                featured
                    ? "border-amber-200/90 ring-1 ring-amber-100 hover:border-amber-300"
                    : "border-slate-200/80 hover:border-blue-200/80"
            }`}
        >
            <div className="relative h-52 overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100">
                <Image
                    src={getImageUrl(imageMeta.path)}
                    alt={imageMeta?.filename ?? "Product image"}
                    fill
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/95 to-transparent" />
                {featured && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                        <IoTimeOutline className="h-3 w-3" />
                        Baru dicetak
                    </span>
                )}
                {product.category?.length > 0 && (
                    <div className="absolute right-3 top-3 flex max-w-[55%] flex-wrap justify-end gap-1">
                        {product.category.slice(0, 2).map((cat) => (
                            <span
                                key={cat}
                                className="rounded-full bg-blue-900/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm backdrop-blur-sm"
                            >
                                {getCategoryLabel(cat, categoryLabelMap)}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-900 group-hover:text-blue-900 transition-colors">
                    {product.name}
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {product.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    {priceLabel && (
                        <span className="font-semibold text-slate-800">
                            {priceLabel}
                        </span>
                    )}
                    {batchCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                            <IoCubeOutline className="h-3.5 w-3.5" />
                            {batchCount} batch
                        </span>
                    )}
                </div>

                <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-amber-500/20 transition group-hover:from-amber-600 group-hover:to-orange-600 group-hover:shadow-lg">
                    <IoPrintOutline className="h-4 w-4" />
                    Print Label
                </span>
            </div>
        </Link>
    );
}

const ProductShows: React.FC<ProductShowsProps> = ({
    title,
    products,
    limit,
    defaultItemsPerPage = 10,
    loading = false,
    featured = false,
    categoryLabelMap,
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(defaultItemsPerPage);

    const displayedProducts = limit
        ? products.slice(0, limit)
        : products.slice(
              (currentPage - 1) * itemsPerPage,
              currentPage * itemsPerPage
          );
    const productCount = limit ? displayedProducts.length : products.length;
    const skeletonCount = limit ?? Math.min(itemsPerPage, 6);

    useEffect(() => {
        setCurrentPage(1);
    }, [products, limit]);

    return (
        <section className="w-full py-2">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                        {featured && (
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                                <IoTimeOutline className="h-4 w-4" />
                            </span>
                        )}
                        {title}
                        {!loading && (
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                                {productCount} produk
                            </span>
                        )}
                    </h2>
                    {featured && !loading && products.length > 0 && (
                        <p className="mt-1 text-sm text-slate-500">
                            Produk yang baru saja Anda daftarkan batch-nya
                        </p>
                    )}
                </div>
            </div>

            <div
                className={`grid w-full gap-5 ${
                    featured
                        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                }`}
            >
                {loading ? (
                    Array.from({ length: skeletonCount }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))
                ) : (
                    displayedProducts.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            featured={featured}
                            categoryLabelMap={categoryLabelMap}
                        />
                    ))
                )}
            </div>

            {displayedProducts.length > 0 && !loading ? (
                !limit && (
                    <div className="mt-6 w-full">
                        <Pagination
                            totalItems={products.length}
                            itemsPerPage={itemsPerPage}
                            currentPage={currentPage}
                            onPageChange={(page) => setCurrentPage(page)}
                            onItemsPerPageChange={(items) => {
                                setItemsPerPage(items);
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                )
            ) : !loading ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-12 text-center">
                    <IoCubeOutline className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 font-medium text-slate-600">
                        Tidak ada produk untuk ditampilkan
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Coba ubah filter atau kata kunci pencarian
                    </p>
                </div>
            ) : null}
        </section>
    );
};

export default ProductShows;
