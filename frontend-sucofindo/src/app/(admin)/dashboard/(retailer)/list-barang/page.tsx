"use client"

import SearchProducts from "../../admincomponents/SearchProducts"
import CategoryProducts from "../../admincomponents/CategoryProducts"
import { useEffect, useMemo, useState } from "react"
import { Label } from "@/app/type/types"
import ProductRetailsPage from "../../admincomponents/productRetails"
import { useLabels } from "@/app/hooks/useLabels"
import { useProduct } from "@/app/hooks/useProduct"

const ListBarangPage = () => {
    const { fetchRetailListLabels, labels, loading } = useLabels()
    const { fetchProducts, products } = useProduct()
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

    const handleSearch = (query: string) => {
        setSearchQuery(query)
    }

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (!userStr) return

        const loggedInUser = JSON.parse(userStr)
        if (loggedInUser?.companyId) {
            fetchRetailListLabels(loggedInUser.companyId)
        }
    }, [fetchRetailListLabels])

    useEffect(() => {
        fetchProducts()
    }, [fetchProducts])

    const productNameById = useMemo(() => {
        const map: Record<number, string> = {}
        for (const p of products) {
            map[Number(p.id)] = p.name
        }
        return map
    }, [products])

    const statusFilters = [
        {
            type: "status",
            label: "Status Pengiriman",
            options: [
                { label: "Arrived At Retail", value: "ARRIVED_AT_RETAIL" },
                {
                    label: "Purchased by Customer",
                    value: "PURCHASED_BY_CUSTOMER",
                },
                { label: "All", value: "all" },
            ],
        },
    ]

    const handleFilterSelect = (type: string, value: string | null) => {
        if (type === "status") {
            setSelectedCategory(value)
        }
    }

    const filteredLabels = useMemo(() => {
        return labels.filter((label: Label) => {
            const productName =
                productNameById[Number(label.productId)] ?? ""
            const matchSearch = productName
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            const matchCategory =
                !selectedCategory ||
                selectedCategory === "all" ||
                label.status === selectedCategory

            return matchSearch && matchCategory
        })
    }, [labels, searchQuery, selectedCategory, productNameById])

    return (
        <>
            <div className="flex gap-3">
                <CategoryProducts
                    filters={statusFilters}
                    onSelect={handleFilterSelect}
                />
                <SearchProducts
                    placeholder="Search your products"
                    onSearch={handleSearch}
                />
            </div>
            <div className="mt-5">
                <ProductRetailsPage
                    label={filteredLabels}
                    link="list-barang"
                    loading={loading}
                />
            </div>
        </>
    )
}

export default ListBarangPage
