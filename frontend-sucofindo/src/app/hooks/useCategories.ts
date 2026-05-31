"use client"

import { useCallback, useState } from "react"
import axios from "axios"
import axiosInstance from "../lib/axiosInstance"

export type ProductCategoryItem = {
    id: string
    name: string
    label: string
    createdAt?: string
}

export function useCategories() {
    const [categories, setCategories] = useState<ProductCategoryItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)

            const token = localStorage.getItem("access_token")
            if (!token) {
                setCategories([])
                return []
            }

            const res = await axiosInstance.get(
                `${process.env.NEXT_PUBLIC_API_URL}/categories`,
                { headers: { Authorization: `Bearer ${token}` } }
            )

            const data: ProductCategoryItem[] = Array.isArray(res.data)
                ? res.data
                : Array.isArray(res.data?.data)
                  ? res.data.data
                  : []

            setCategories(data)
            return data
        } catch (err: any) {
            setError(err.response?.data?.message || "Gagal memuat kategori")
            setCategories([])
            return []
        } finally {
            setLoading(false)
        }
    }, [])

    const createCategory = useCallback(
        async (label: string) => {
            const token = localStorage.getItem("access_token")
            if (!token) throw new Error("Tidak ada token login")

            const res = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/categories`,
                { label },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            const created: ProductCategoryItem = res.data
            setCategories((prev) => {
                if (prev.some((c) => c.name === created.name)) return prev
                return [...prev, created].sort((a, b) =>
                    a.label.localeCompare(b.label)
                )
            })
            return created
        },
        []
    )

    const deleteCategory = useCallback(async (id: string) => {
        const token = localStorage.getItem("access_token")
        if (!token) throw new Error("Tidak ada token login")

        await axios.delete(
            `${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
        )

        setCategories((prev) => prev.filter((c) => c.id !== id))
    }, [])

    return {
        categories,
        loading,
        error,
        fetchCategories,
        createCategory,
        deleteCategory,
    }
}
