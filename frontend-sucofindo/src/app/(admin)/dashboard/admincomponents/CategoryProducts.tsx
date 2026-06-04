import { useState } from "react";
import { IoChevronDown } from "react-icons/io5";

type FilterCategory = {
    type: string;
    label: string;
    options: { label: string; value: string }[];
};

type CategoryProductsProps = {
    filters: FilterCategory[];
    onSelect: (type: string, value: string | null) => void;
};

const CategoryProducts: React.FC<CategoryProductsProps> = ({ filters, onSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState<{ [key: string]: string | null }>({});

    const handleSelect = (type: string, value: string | null) => {
        setSelectedFilters((prev) => ({ ...prev, [type]: value }));
        onSelect(type, value);
        setIsOpen(false);
    };

    const selectedText = Object.entries(selectedFilters)
        .filter(([_, value]) => value)
        .map(([type, value]) => {
            const filter = filters.find((f) => f.type === type);
            const option = filter?.options.find((opt) => opt.value === value);
            return option?.label;
        })
        .filter(Boolean)
        .join(", ") || "Filter";

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-12 min-w-[9rem] shrink-0 items-center justify-between gap-2 rounded-xl border border-blue-800 bg-blue-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
                <span className="truncate">{selectedText}</span>
                <IoChevronDown
                    className={`h-4 w-4 shrink-0 transition ${isOpen ? "rotate-180" : ""}`}
                />
            </button>

            {isOpen && (
                <div className="absolute left-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                    {filters.map((filter) => (
                        <div key={filter.type} className="mb-2">
                            <span className="text-xs font-semibold text-gray-500">{filter.label}</span>
                            {filter.options.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleSelect(filter.type, option.value)}
                                    className={`block w-full rounded-lg text-left px-4 py-2 text-sm transition ${
                                        selectedFilters[filter.type] === option.value
                                            ? "bg-blue-50 font-semibold text-blue-900"
                                            : "text-slate-700 hover:bg-slate-50"
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CategoryProducts;
