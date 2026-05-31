'use client'

import { useEffect, useRef, useState } from "react";
import { IoArrowDownCircle } from "react-icons/io5";

const DropdownOneSelect = ({
    label,
    options,
    selected,
    onChange,
    placeholder = "Select...",
}: {
    label?: string;
    options: { value: string; label: string }[];
    selected: string | null;
    onChange: (newSelected: string | null) => void;
    placeholder?: string;
}) => {
    const ref = useRef<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        function onDocClick(e: MouseEvent) {
            if (!ref.current) return;
            if (!ref.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("click", onDocClick);
        return () => document.removeEventListener("click", onDocClick);
    }, []);

    const handleSelect = (value: string) => {
        onChange(value);
        setOpen(false);
        setSearchTerm("");
    };

    const filteredOptions = options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative" ref={ref}>
            {label && (
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    {label}
                </label>
            )}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
                <span
                    className={`truncate ${
                        selected ? "text-slate-800" : "text-slate-400"
                    }`}
                >
                    {selected
                        ? options.find((o) => o.value === selected)?.label ?? selected
                        : placeholder}
                </span>
                <IoArrowDownCircle />
            </button>

            {open && (
                <div className="absolute z-40 mt-2 w-full max-h-56 overflow-auto rounded-md border bg-white shadow">
                    <div className="p-2">
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                    </div>
                    <ul>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <li
                                    key={opt.value}
                                    onClick={() => handleSelect(opt.value)}
                                    className={`cursor-pointer px-4 py-2 text-sm text-slate-800 hover:bg-blue-50 ${
                                        selected === opt.value
                                            ? "bg-blue-100 font-semibold text-blue-900"
                                            : ""
                                    }`}
                                >
                                    {opt.label}
                                </li>
                            ))
                        ) : (
                            <li className="px-4 py-2 text-sm text-slate-500">
                                Tidak ditemukan
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default DropdownOneSelect;
