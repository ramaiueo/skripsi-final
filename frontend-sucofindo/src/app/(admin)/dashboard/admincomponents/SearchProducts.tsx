"use client"

import { useState } from "react"
import { IoSearch } from "react-icons/io5"

interface SearchProductsProps {
    placeholder?: string
    onSearch: (query: string) => void
}

const inputClass =
    "w-full h-12 rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"

const SearchProducts: React.FC<SearchProductsProps> = ({
    placeholder = "Cari…",
    onSearch,
}) => {
    const [query, setQuery] = useState("")

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setQuery(value)
        onSearch(value)
    }

    return (
        <div className="relative w-full">
            <IoSearch
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                aria-hidden
            />
            <input
                type="search"
                className={inputClass}
                placeholder={placeholder}
                value={query}
                onChange={handleChange}
                aria-label={placeholder}
            />
        </div>
    )
}

export default SearchProducts
