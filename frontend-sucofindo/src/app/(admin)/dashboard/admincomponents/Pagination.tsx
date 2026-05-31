"use client"

import { useEffect, useState } from "react";
import Image from "next/image";
import { IoArrowForwardCircle,IoArrowBackCircle } from "react-icons/io5";

interface PaginationProps {
    totalItems: number;
    itemsPerPage: number;
    currentPage: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (items: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
    totalItems,
    itemsPerPage,
    currentPage,
    onPageChange,
    onItemsPerPageChange,
}) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const [inputPage, setInputPage] = useState(currentPage);

    useEffect(() => {
        setInputPage(currentPage);
    }, [currentPage]);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-slate-800 shadow-sm">
            <div className="flex items-center space-x-2">
                <span className="hidden text-sm text-slate-600 sm:block">
                    Item per halaman
                </span>
                <select
                    className="border px-2 py-1 rounded-md bg-blue-900 text-white border-blue-900 hover:bg-blue-800 cursor-pointer"
                    value={itemsPerPage}
                    onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                </select>
            </div>

            <div className="text-sm text-slate-600">
                {itemsPerPage * (currentPage - 1) + 1} –{" "}
                {Math.min(itemsPerPage * currentPage, totalItems)} dari{" "}
                {totalItems} item
            </div>

            <div className="flex items-center space-x-2">
                <button
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    className={`px-2 py-1 border rounded-md flex items-center gap-2 ${
                        currentPage === 1 ? "text-gray-300" : "bg-blue-900 text-white border-blue-900 hover:bg-blue-800 cursor-pointer"
                    }`}
                >
                    <IoArrowBackCircle />
                    <div className="hidden sm:block"> Previous</div>
                </button>
                <input
                    type="text"
                    className="w-12 rounded-lg border border-slate-200 bg-white text-center text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    value={inputPage}
                    onChange={(e) => setInputPage(Number(e.target.value))}
                    onBlur={() => {
                        if (inputPage > 0 && inputPage <= totalPages) {
                            onPageChange(inputPage);
                        } else {
                            setInputPage(currentPage);
                        }
                    }}
                />
                <span className="text-sm text-slate-600">/ {totalPages}</span>
                <button
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    className={`px-2 py-1 border rounded-md flex items-center gap-1 ${
                        currentPage === totalPages ? "text-gray-300" : "bg-blue-900 text-white border-blue-900 hover:bg-blue-800 cursor-pointer"
                    }`}
                >
                    <div className="hidden sm:block">
                        Next
                    </div>
                    <IoArrowForwardCircle />
                </button>
            </div>
        </div>
    );
};

export default Pagination;
