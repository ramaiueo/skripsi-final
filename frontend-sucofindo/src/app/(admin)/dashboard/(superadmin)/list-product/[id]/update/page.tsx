"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import {
    IoArrowBack,
    IoBusiness,
    IoCube,
    IoImage,
    IoPricetags,
    IoTrash,
    IoCloudUpload,
    IoCreate,
} from "react-icons/io5"
import SuccessModal from "@/app/(admin)/dashboard/admincomponents/SuccessPopUpModal"
import ErrorPopUpModal from "@/app/(admin)/dashboard/admincomponents/ErrorPopUpModal"
import { useProduct } from "@/app/hooks/useProduct"
import { useCompany } from "@/app/hooks/useCompany"
import { useCategories } from "@/app/hooks/useCategories"
import CategoryMultiSelectWithAdd from "../../../superadmincomponents/CategoryMultiSelectWithAdd"
import { getImageUrl } from "@/app/lib/path"
import { resolveListProductReturnPath } from "@/app/lib/listProductQuery"

type FormState = {
    name: string
    description: string
    price: string
    companyId: string
    categories: string[]
}

function FormField({
    label,
    hint,
    children,
}: {
    label: string
    hint?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
                {label}
            </label>
            {children}
            {hint && <p className="text-xs text-slate-400">{hint}</p>}
        </div>
    )
}

function SectionCard({
    icon: Icon,
    title,
    subtitle,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>
    title: string
    subtitle?: string
    children: React.ReactNode
}) {
    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/50">
            <div className="flex items-start gap-3 mb-5 pb-4 border-b border-slate-100">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
                    <Icon className="h-5 w-5" aria-hidden />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800">{title}</h3>
                    {subtitle && (
                        <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
                    )}
                </div>
            </div>
            <div className="space-y-5">{children}</div>
        </section>
    )
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"

function getProductImagePath(product: { image?: { path?: string }[] } | null) {
    if (!product?.image?.length) return null
    const last = product.image[product.image.length - 1]
    return last?.path ? getImageUrl(last.path) : null
}

export default function UpdateProduct() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const searchParams = useSearchParams()
    const listBackPath = resolveListProductReturnPath(searchParams.get("from"))
    const { product, fetchProductById, updateProduct, loading: productLoading } =
        useProduct()
    const { factories, fetchFactories } = useCompany()
    const {
        categories: categoryList,
        fetchCategories,
        createCategory,
        deleteCategory,
        loading: categoriesLoading,
    } = useCategories()

    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [hydrated, setHydrated] = useState(false)

    const [formData, setFormData] = useState<FormState>({
        name: "",
        description: "",
        price: "",
        companyId: "",
        categories: [],
    })

    const [image, setImage] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (id) fetchProductById(id)
        fetchFactories()
        fetchCategories()
    }, [id, fetchProductById, fetchFactories, fetchCategories])

    useEffect(() => {
        if (!product || hydrated) return

        const productCategories: string[] = Array.isArray(product.category)
            ? product.category.map((c: unknown) =>
                  typeof c === "string" ? c : (c as { id?: string })?.id ?? ""
              )
            : []

        setFormData({
            name: product.name ?? "",
            description: product.description ?? "",
            price: product.price?.toString() ?? "",
            companyId: product.companyId ?? "",
            categories: productCategories.filter(Boolean),
        })
        setHydrated(true)
    }, [product, hydrated])

    useEffect(() => {
        if (!image) {
            setImagePreview(null)
            return
        }
        const url = URL.createObjectURL(image)
        setImagePreview(url)
        return () => URL.revokeObjectURL(url)
    }, [image])

    const handleFieldChange = (k: keyof FormState, v: string) =>
        setFormData((s) => ({ ...s, [k]: v }))

    const applyImageFile = (file: File) => {
        const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase()
        if (![".jpeg", ".png", ".jpg"].includes(ext)) {
            setErrorMessage("Hanya format JPEG atau PNG yang diperbolehkan.")
            setShowError(true)
            return
        }
        if (ext === ".jpg") {
            setErrorMessage("Gunakan ekstensi .jpeg, bukan .jpg")
            setShowError(true)
            return
        }
        setImage(file)
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) applyImageFile(file)
    }

    const clearNewImage = () => {
        setImage(null)
        if (fileInputRef.current) fileInputRef.current.value = ""
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!id) return

        if (
            !formData.name.trim() ||
            !formData.description.trim() ||
            !formData.price ||
            formData.categories.length === 0
        ) {
            setErrorMessage(
                "Nama, deskripsi, harga, dan minimal 1 kategori wajib diisi."
            )
            setShowError(true)
            return
        }

        try {
            setSubmitting(true)
            const data = new FormData()
            data.append("name", formData.name.trim())
            data.append("description", formData.description.trim())
            data.append("price", formData.price)
            data.append("companyId", formData.companyId)
            data.append("categories", JSON.stringify(formData.categories))

            if (image) data.append("image", image)

            await updateProduct(id, data)

            setSuccessMessage("Produk berhasil diperbarui!")
            setShowSuccess(true)
            setTimeout(() => router.push(listBackPath), 1200)
        } catch {
            setErrorMessage("Gagal memperbarui produk. Periksa data dan coba lagi.")
            setShowError(true)
        } finally {
            setSubmitting(false)
        }
    }

    const factoryName =
        factories.find((f) => f.id === formData.companyId)?.name ??
        product?.companyId ??
        "—"

    const currentImageUrl = getProductImagePath(product)
    const displayImage = imagePreview ?? currentImageUrl
    const categoryLabels = formData.categories
        .map((name) => categoryList.find((c) => c.name === name)?.label ?? name)
        .join(", ")

    const isLoading = productLoading && !product

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto pb-8 animate-pulse space-y-6">
                <div className="h-32 rounded-2xl bg-slate-200" />
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 h-80 rounded-2xl bg-slate-200" />
                    <div className="lg:col-span-2 h-80 rounded-2xl bg-slate-200" />
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto pb-8">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 px-6 py-8 mb-8 shadow-xl">
                <div
                    className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"
                    aria-hidden
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <Link
                            href={listBackPath}
                            className="inline-flex items-center gap-1.5 text-sm text-cyan-200/90 hover:text-white transition-colors mb-3"
                        >
                            <IoArrowBack className="h-4 w-4" />
                            Kembali ke daftar produk
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                            Edit Produk
                        </h1>
                        <p className="text-blue-200/80 mt-1.5 text-sm sm:text-base max-w-lg">
                            {product?.name
                                ? `Perbarui data "${product.name}"`
                                : "Perbarui informasi produk di sistem ChainTrack."}
                        </p>
                    </div>
                    <div className="hidden sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                        <IoCreate className="h-8 w-8 text-cyan-300" aria-hidden />
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3 space-y-6">
                        <SectionCard
                            icon={IoCube}
                            title="Informasi Produk"
                            subtitle="Nama, deskripsi, dan harga jual"
                        >
                            <FormField label="Nama Produk">
                                <input
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleFieldChange("name", e.target.value)
                                    }
                                    placeholder="Masukkan nama produk"
                                    className={inputClass}
                                />
                            </FormField>

                            <FormField label="Deskripsi">
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        handleFieldChange(
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    placeholder="Jelaskan spesifikasi, bahan, atau keunggulan produk..."
                                    rows={4}
                                    className={`${inputClass} resize-none`}
                                />
                            </FormField>

                            <FormField label="Harga (Rp)" hint="Tanpa titik atau koma">
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                                        Rp
                                    </span>
                                    <input
                                        type="number"
                                        min={0}
                                        value={formData.price}
                                        onChange={(e) =>
                                            handleFieldChange("price", e.target.value)
                                        }
                                        placeholder="0"
                                        className={`${inputClass} pl-10`}
                                    />
                                </div>
                            </FormField>
                        </SectionCard>

                        <SectionCard
                            icon={IoBusiness}
                            title="Factory & Kategori"
                            subtitle="Factory tidak dapat diubah setelah produk dibuat"
                        >
                            <FormField label="Factory">
                                <div
                                    className={`${inputClass} bg-slate-100 text-slate-600 cursor-not-allowed`}
                                >
                                    {factoryName}
                                </div>
                            </FormField>

                            <CategoryMultiSelectWithAdd
                                label="Kategori"
                                categories={categoryList}
                                selected={formData.categories}
                                onChange={(vals) =>
                                    setFormData((s) => ({ ...s, categories: vals }))
                                }
                                onAddCategory={createCategory}
                                onDeleteCategory={deleteCategory}
                                loading={categoriesLoading}
                                placeholder="Pilih satu atau lebih kategori"
                            />
                        </SectionCard>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <SectionCard
                            icon={IoImage}
                            title="Foto Produk"
                            subtitle="Kosongkan jika tidak ingin mengganti gambar"
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png, image/jpeg"
                                onChange={handleFileChange}
                                className="hidden"
                            />

                            {displayImage ? (
                                <div className="relative group rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-100 aspect-square">
                                    <Image
                                        src={displayImage}
                                        alt={formData.name || "Preview produk"}
                                        fill
                                        className="object-cover"
                                        unoptimized
                                    />
                                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="px-4 py-2 rounded-xl bg-white text-sm font-semibold text-slate-800 shadow-lg"
                                        >
                                            Ganti
                                        </button>
                                        {image && (
                                            <button
                                                type="button"
                                                onClick={clearNewImage}
                                                className="p-2 rounded-xl bg-red-500 text-white shadow-lg"
                                                aria-label="Batalkan gambar baru"
                                            >
                                                <IoTrash className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                    <p className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3 text-xs text-white truncate">
                                        {image
                                            ? image.name
                                            : imagePreview
                                              ? "Gambar baru"
                                              : "Gambar saat ini"}
                                    </p>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault()
                                        const file = e.dataTransfer.files?.[0]
                                        if (file) applyImageFile(file)
                                    }}
                                    className="w-full aspect-square rounded-2xl border-2 border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-blue-50/50 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:bg-blue-50/80 transition-all group"
                                >
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 group-hover:scale-105 transition-transform">
                                        <IoCloudUpload className="h-8 w-8" />
                                    </div>
                                    <div className="text-center px-4">
                                        <p className="font-semibold text-slate-700">
                                            Unggah gambar baru
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            PNG, JPEG
                                        </p>
                                    </div>
                                </button>
                            )}
                        </SectionCard>

                        {(formData.name || factoryName !== "—") && (
                            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-50/50 p-5">
                                <div className="flex items-center gap-2 mb-3">
                                    <IoPricetags className="h-5 w-5 text-amber-600" />
                                    <span className="text-sm font-bold text-amber-800">
                                        Ringkasan perubahan
                                    </span>
                                </div>
                                <dl className="space-y-2 text-sm">
                                    {formData.name && (
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-500">Produk</dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%] truncate">
                                                {formData.name}
                                            </dd>
                                        </div>
                                    )}
                                    <div className="flex justify-between gap-2">
                                        <dt className="text-slate-500">Factory</dt>
                                        <dd className="font-medium text-slate-800 text-right max-w-[60%] truncate">
                                            {factoryName}
                                        </dd>
                                    </div>
                                    {formData.price && (
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-500">Harga</dt>
                                            <dd className="font-medium text-slate-800">
                                                Rp{" "}
                                                {Number(formData.price).toLocaleString(
                                                    "id-ID"
                                                )}
                                            </dd>
                                        </div>
                                    )}
                                    {formData.categories.length > 0 && (
                                        <div className="flex justify-between items-start gap-2">
                                            <dt className="text-slate-500 shrink-0">
                                                Kategori
                                            </dt>
                                            <dd className="font-medium text-slate-800 text-right max-w-[60%]">
                                                {categoryLabels}
                                            </dd>
                                        </div>
                                    )}
                                    {image && (
                                        <div className="flex justify-between gap-2">
                                            <dt className="text-slate-500">Gambar</dt>
                                            <dd className="font-medium text-emerald-700">
                                                Akan diganti
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        )}
                    </div>
                </div>

                <div className="sticky bottom-0 z-10 -mx-2 px-2 py-4 bg-[#F7F8FA]/95 backdrop-blur-md border-t border-slate-200/80 rounded-2xl">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 max-w-5xl mx-auto">
                        <Link
                            href={listBackPath}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting || !hydrated}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold shadow-lg shadow-amber-500/30 hover:shadow-amber-500/40 hover:from-amber-400 hover:to-orange-400 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        >
                            {submitting ? (
                                <>
                                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Menyimpan...
                                </>
                            ) : (
                                "Simpan Perubahan"
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Produk berhasil diperbarui"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal memperbarui produk"
                message={errorMessage}
            />
        </div>
    )
}
