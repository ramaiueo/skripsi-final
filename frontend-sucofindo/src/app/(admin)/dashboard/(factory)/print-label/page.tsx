"use client"

import SearchProducts from "../../admincomponents/SearchProducts"
import ProductShows from "../../admincomponents/ProductShows";
import { useEffect, useMemo, useState } from 'react';
import { useProduct } from "@/app/hooks/useProduct";
import { useInvoice } from "@/app/hooks/useInvoices";
import { useCategories } from "@/app/hooks/useCategories";
import { Invoice, Product } from "@/app/type/types";
import Link from "next/link";
import {
    buildCategoryLabelMap,
    getCategoryLabel,
} from "@/app/lib/categoryLabels";

const PrintLabelPage = () => {
    const { fetchProducts, products } = useProduct();
    const { fetchInvoices, invoices } = useInvoice();
    const { categories, fetchCategories } = useCategories();
    const [searchQuery, setSearchQuery] = useState("");
    const [companyId, setCompanyId] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [fullLoading, setFullLoading] = useState(true);

    const handleSearch = (query: string) => {
        setSearchQuery(query);
    };

    useEffect(() => {
        const loadData = async () => {
            setFullLoading(true);
            await Promise.all([
                fetchProducts(),
                fetchInvoices(),
                fetchCategories(),
            ]);
            setFullLoading(false);
        };
        loadData();
    }, [fetchProducts, fetchInvoices, fetchCategories]);

    const categoryLabelMap = useMemo(
        () => buildCategoryLabelMap(categories),
        [categories]
    );

    const companyProducts = useMemo(() => {
        if (!companyId) return [];
        return products.filter((p: Product) => p.companyId === companyId);
    }, [products, companyId]);

    const categoryFilterOptions = useMemo(() => {
        const seen = new Set<string>();
        for (const product of companyProducts) {
            for (const cat of product.category ?? []) {
                if (cat?.trim()) seen.add(cat);
            }
        }
        return Array.from(seen)
            .sort((a, b) =>
                getCategoryLabel(a, categoryLabelMap).localeCompare(
                    getCategoryLabel(b, categoryLabelMap),
                    "id"
                )
            )
            .map((value) => ({
                value,
                label: getCategoryLabel(value, categoryLabelMap),
            }));
    }, [companyProducts, categoryLabelMap]);

    useEffect(() => {
        if (selectedCategory === "all") return;
        if (
            !categoryFilterOptions.some((o) => o.value === selectedCategory)
        ) {
            setSelectedCategory("all");
        }
    }, [categoryFilterOptions, selectedCategory]);

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (userStr) {
            const loggedInUser = JSON.parse(userStr);
            if (loggedInUser?.companyId) {
                setCompanyId(loggedInUser.companyId);
            }
        }
    }, []);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return companyProducts.filter((p: Product) => {
            const matchSearch =
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q);
            const matchCategory =
                selectedCategory === "all" ||
                p.category.includes(selectedCategory);

            return matchSearch && matchCategory;
        });
    }, [companyProducts, searchQuery, selectedCategory]);

    const recentlyPrintedProducts = useMemo(() => {
        if (!companyId) return [];

        const factoryInvoices = invoices
            .filter((inv: Invoice) => inv.companyId === companyId)
            .sort(
                (a, b) =>
                    new Date(b.createdAt ?? 0).getTime() -
                    new Date(a.createdAt ?? 0).getTime()
            );

        const seenProductIds = new Set<number>();
        const recent: Product[] = [];

        for (const inv of factoryInvoices) {
            if (seenProductIds.has(inv.productId)) continue;
            seenProductIds.add(inv.productId);

            const product = products.find(
                (p) => Number(p.id) === inv.productId
            );
            if (product) recent.push(product);
            if (recent.length >= 3) break;
        }

        return recent;
    }, [invoices, products, companyId]);

    return (
        <div className="w-full space-y-8">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    Print Label Barang
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Pilih produk untuk mendaftarkan batch produksi. Setelah itu
                    lanjutkan ke{" "}
                    <Link
                        href="/dashboard/qc-checklist"
                        className="font-semibold text-blue-900 underline hover:no-underline"
                    >
                        QC Checklist
                    </Link>{" "}
                    sebelum pengiriman.
                </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
                <SearchProducts
                    placeholder="Cari nama atau deskripsi produk..."
                    onSearch={handleSearch}
                />

                {categoryFilterOptions.length > 0 && (
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Filter kategori
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedCategory("all")}
                                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                                    selectedCategory === "all"
                                        ? "bg-blue-900 text-white shadow-md"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                Semua
                            </button>
                            {categoryFilterOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                        setSelectedCategory(opt.value)
                                    }
                                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                                        selectedCategory === opt.value
                                            ? "bg-blue-900 text-white shadow-md"
                                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {!fullLoading && (
                    <p className="text-xs text-slate-500">
                        Menampilkan{" "}
                        <span className="font-semibold text-slate-700">
                            {filteredProducts.length}
                        </span>{" "}
                        produk
                        {selectedCategory !== "all" && (
                            <>
                                {" "}
                                · kategori{" "}
                                <span className="font-semibold text-slate-700">
                                    {getCategoryLabel(
                                        selectedCategory,
                                        categoryLabelMap
                                    )}
                                </span>
                            </>
                        )}
                        {searchQuery.trim() && (
                            <>
                                {" "}
                                · pencarian &quot;{searchQuery.trim()}&quot;
                            </>
                        )}
                    </p>
                )}
            </div>

            {recentlyPrintedProducts.length > 0 || fullLoading ? (
                <ProductShows
                    title="Baru Dicetak"
                    products={recentlyPrintedProducts}
                    limit={3}
                    loading={fullLoading}
                    featured
                    categoryLabelMap={categoryLabelMap}
                />
            ) : null}

            <ProductShows
                title="Semua Produk"
                products={filteredProducts}
                defaultItemsPerPage={9}
                loading={fullLoading}
                categoryLabelMap={categoryLabelMap}
            />
        </div>
    )
}

export default PrintLabelPage
