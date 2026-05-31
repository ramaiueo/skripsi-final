"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import {
    IoAdd,
    IoCreateOutline,
    IoCube,
    IoPricetag,
    IoSearch,
    IoTrashOutline,
} from "react-icons/io5"
import SuccessModal from "../../admincomponents/SuccessPopUpModal"
import Pagination from "../../admincomponents/Pagination"
import { Product } from "@/app/type/types"
import { useProduct } from "@/app/hooks/useProduct"
import { getImageUrl } from "@/app/lib/path"
import { useCategories } from "@/app/hooks/useCategories"

function formatPrice(price: string | number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(Number(price))
}

function getProductImagePath(product: Product): string | null {
    const img = product.image?.[product.image.length - 1]
    return img?.path ?? null
}

function ProductCardSkeleton() {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse">
            <div className="h-52 bg-slate-200" />
            <div className="p-5 space-y-3">
                <div className="h-5 bg-slate-200 rounded-lg w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-1/2" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
            </div>
        </div>
    )
}

const ProductList = () => {
    const { products, fetchProducts, deleteProduct, loading } = useProduct()
    const { categories, fetchCategories } = useCategories()
    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(9)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string>("all")
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        fetchProducts()
        fetchCategories()
    }, [fetchProducts, fetchCategories])

    const categoryLabelMap = useMemo(() => {
        const map: Record<string, string> = {}
        categories.forEach((c) => {
            map[c.name] = c.label
        })
        return map
    }, [categories])

    const filteredProducts = useMemo(() => {
        return products.filter((product: Product) => {
            const q = searchQuery.toLowerCase()
            const matchSearch =
                product.name?.toLowerCase().includes(q) ||
                product.description?.toLowerCase().includes(q)
            const matchCategory =
                selectedCategory === "all" ||
                product.category?.includes(selectedCategory)
            return matchSearch && matchCategory
        })
    }, [products, searchQuery, selectedCategory])

    const displayedProducts = filteredProducts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    useEffect(() => {
        setCurrentPage(1)
    }, [searchQuery, selectedCategory])

    const handleDelete = async (product: Product) => {
        const ok = window.confirm(
            `Hapus produk "${product.name}"? Tindakan ini tidak dapat dibatalkan.`
        )
        if (!ok) return

        try {
            setDeletingId(String(product.id))
            await deleteProduct(String(product.id))
            setSuccessMessage(`"${product.name}" berhasil dihapus.`)
            setShowSuccess(true)
            await fetchProducts()
        } catch (error: any) {
            setSuccessMessage(
                error?.response?.data?.message || "Gagal menghapus produk."
            )
            setShowSuccess(true)
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Daftar Produk
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base">
                            Kelola produk factory di sistem ChainTrack.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/list-product/create"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-950 text-sm font-bold shadow-lg hover:bg-blue-50 transition-colors shrink-0"
                    >
                        <IoAdd className="h-5 w-5" />
                        Tambah Produk
                    </Link>
                </div>
            </div>

            {/* Toolbar */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm mb-6">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="relative flex-1">
                        <IoSearch className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama atau deskripsi produk..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 lg:items-center">
                        <button
                            type="button"
                            onClick={() => setSelectedCategory("all")}
                            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                selectedCategory === "all"
                                    ? "bg-blue-900 text-white shadow-md"
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                        >
                            Semua
                        </button>
                        {categories.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => setSelectedCategory(c.name)}
                                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                                    selectedCategory === c.name
                                        ? "bg-blue-900 text-white shadow-md"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-3">
                    Menampilkan{" "}
                    <span className="font-semibold text-slate-700">
                        {filteredProducts.length}
                    </span>{" "}
                    produk
                    {searchQuery && ` untuk "${searchQuery}"`}
                </p>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <ProductCardSkeleton key={i} />
                    ))}
                </div>
            ) : displayedProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {displayedProducts.map((product) => {
                        const imagePath = getProductImagePath(product)
                        const isDeleting = deletingId === String(product.id)

                        return (
                            <article
                                key={product.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-lg hover:border-slate-300/80 transition-all duration-300"
                            >
                                <div className="relative h-52 overflow-hidden bg-slate-100">
                                    {imagePath ? (
                                        <Image
                                            src={getImageUrl(imagePath)}
                                            alt={product.name}
                                            fill
                                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                                            unoptimized
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-slate-300">
                                            <IoCube className="h-16 w-16" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                        {product.category?.map((cat) => (
                                            <span
                                                key={cat}
                                                className="rounded-full bg-white/95 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-900 shadow-sm"
                                            >
                                                {categoryLabelMap[cat] ?? cat}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col p-5">
                                    <h2 className="text-lg font-bold text-slate-800 leading-snug line-clamp-2">
                                        {product.name}
                                    </h2>

                                    <p className="mt-2 text-xl font-bold text-blue-900">
                                        {formatPrice(product.price)}
                                    </p>

                                    <p className="mt-3 text-sm text-slate-500 leading-relaxed line-clamp-3 flex-1">
                                        {product.description}
                                    </p>

                                    <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2">
                                        <Link
                                            href={`/dashboard/list-product/${product.id}/update`}
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-blue-300 transition-colors"
                                        >
                                            <IoCreateOutline className="h-4 w-4" />
                                            Edit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(product)}
                                            disabled={isDeleting}
                                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-sm font-semibold text-red-600 border border-red-100 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <IoTrashOutline className="h-4 w-4" />
                                            {isDeleting ? "..." : "Hapus"}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            ) : (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 px-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-4">
                        <IoPricetag className="h-8 w-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700">
                        Belum ada produk
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                        {searchQuery || selectedCategory !== "all"
                            ? "Tidak ada produk yang cocok dengan filter. Coba ubah pencarian atau kategori."
                            : "Mulai tambahkan produk pertama untuk factory."}
                    </p>
                    {!searchQuery && selectedCategory === "all" && (
                        <Link
                            href="/dashboard/list-product/create"
                            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                        >
                            <IoAdd className="h-5 w-5" />
                            Tambah Produk
                        </Link>
                    )}
                </div>
            )}

            {filteredProducts.length > 0 && !loading && (
                <div className="mt-8">
                    <Pagination
                        totalItems={filteredProducts.length}
                        itemsPerPage={itemsPerPage}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        onItemsPerPageChange={(items) => {
                            setItemsPerPage(items)
                            setCurrentPage(1)
                        }}
                    />
                </div>
            )}

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Berhasil"
                message={successMessage}
            />
        </div>
    )
}

export default ProductList
