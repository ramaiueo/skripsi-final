"use client"

import { useState } from "react"
import { IoChevronDown, IoAdd, IoTrashOutline } from "react-icons/io5"
import DropdownMultipleSelect from "./DropdownMultipleSelect"
import type { ProductCategoryItem } from "@/app/hooks/useCategories"

type Props = {
    label?: string
    categories: ProductCategoryItem[]
    selected: string[]
    onChange: (names: string[]) => void
    onAddCategory: (label: string) => Promise<ProductCategoryItem>
    onDeleteCategory: (id: string) => Promise<void>
    loading?: boolean
    placeholder?: string
}

const CategoryMultiSelectWithAdd = ({
    label = "Categories",
    categories,
    selected,
    onChange,
    onAddCategory,
    onDeleteCategory,
    loading = false,
    placeholder = "Pilih kategori",
}: Props) => {
    const [showAddForm, setShowAddForm] = useState(false)
    const [showManageForm, setShowManageForm] = useState(false)
    const [newLabel, setNewLabel] = useState("")
    const [adding, setAdding] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [addError, setAddError] = useState<string | null>(null)
    const [deleteError, setDeleteError] = useState<string | null>(null)

    const options = categories.map((c) => ({
        value: c.name,
        label: c.label,
    }))

    const handleAdd = async () => {
        const trimmed = newLabel.trim()
        if (!trimmed) {
            setAddError("Nama kategori wajib diisi")
            return
        }

        setAdding(true)
        setAddError(null)
        try {
            const created = await onAddCategory(trimmed)
            const next = selected.includes(created.name)
                ? selected
                : [...selected, created.name]
            onChange(next)
            setNewLabel("")
            setShowAddForm(false)
        } catch (err: any) {
            setAddError(
                err.response?.data?.message ||
                    err.message ||
                    "Gagal menambah kategori"
            )
        } finally {
            setAdding(false)
        }
    }

    const handleDelete = async (cat: ProductCategoryItem) => {
        const ok = window.confirm(
            `Hapus kategori "${cat.label}"? Pastikan tidak ada produk yang masih memakai kategori ini.`
        )
        if (!ok) return

        setDeletingId(cat.id)
        setDeleteError(null)
        try {
            await onDeleteCategory(cat.id)
            onChange(selected.filter((n) => n !== cat.name))
        } catch (err: any) {
            setDeleteError(
                err.response?.data?.message ||
                    err.message ||
                    "Gagal menghapus kategori"
            )
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <div className="space-y-2">
            <DropdownMultipleSelect
                label={label}
                options={options}
                selected={selected}
                onChange={onChange}
                placeholder={loading ? "Memuat kategori..." : placeholder}
                disabled={loading}
            />

            <div className="flex flex-wrap gap-x-4 gap-y-1">
                <button
                    type="button"
                    onClick={() => {
                        setShowAddForm((v) => !v)
                        setAddError(null)
                    }}
                    className="flex items-center gap-1.5 text-sm font-medium text-blue-900 hover:text-blue-700 transition-colors"
                >
                    <IoAdd className="h-4 w-4" aria-hidden />
                    <span>Tambah kategori baru</span>
                    <IoChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                            showAddForm ? "rotate-180" : ""
                        }`}
                        aria-hidden
                    />
                </button>

                {categories.length > 0 && (
                    <button
                        type="button"
                        onClick={() => {
                            setShowManageForm((v) => !v)
                            setDeleteError(null)
                        }}
                        className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
                    >
                        <IoTrashOutline className="h-4 w-4" aria-hidden />
                        <span>Hapus kategori</span>
                        <IoChevronDown
                            className={`h-4 w-4 transition-transform duration-200 ${
                                showManageForm ? "rotate-180" : ""
                            }`}
                            aria-hidden
                        />
                    </button>
                )}
            </div>

            {showAddForm && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={newLabel}
                            onChange={(e) => {
                                setNewLabel(e.target.value)
                                setAddError(null)
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault()
                                    handleAdd()
                                }
                            }}
                            placeholder="Contoh: Aksesoris"
                            className="flex-1 px-4 py-2.5 rounded-xl bg-white text-sm border border-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                            disabled={adding}
                            autoFocus
                        />
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={adding || !newLabel.trim()}
                            className="shrink-0 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50"
                        >
                            {adding ? "Menyimpan..." : "Simpan"}
                        </button>
                    </div>
                    {addError && (
                        <p className="text-red-500 text-xs mt-2">{addError}</p>
                    )}
                </div>
            )}

            {showManageForm && categories.length > 0 && (
                <div className="rounded-xl border border-red-100 bg-red-50/30 p-4 space-y-2">
                    <p className="text-xs text-slate-500 mb-3">
                        Pilih kategori yang ingin dihapus. Kategori yang masih
                        dipakai produk tidak bisa dihapus.
                    </p>
                    {categories.map((cat) => (
                        <div
                            key={cat.id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-white border border-slate-100 px-4 py-3"
                        >
                            <div className="min-w-0">
                                <p className="font-semibold text-sm text-slate-800 truncate">
                                    {cat.label}
                                </p>
                                <p className="text-xs text-slate-400">{cat.name}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleDelete(cat)}
                                disabled={deletingId === cat.id}
                                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 border border-red-100 hover:bg-red-600 hover:text-white transition-colors disabled:opacity-50"
                            >
                                <IoTrashOutline className="h-3.5 w-3.5" />
                                {deletingId === cat.id ? "..." : "Hapus"}
                            </button>
                        </div>
                    ))}
                    {deleteError && (
                        <p className="text-red-500 text-xs">{deleteError}</p>
                    )}
                </div>
            )}
        </div>
    )
}

export default CategoryMultiSelectWithAdd
