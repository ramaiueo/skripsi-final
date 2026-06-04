/** Label tampilan untuk nilai kategori (enum / name dari API) */
export const DEFAULT_CATEGORY_LABELS: Record<string, string> = {
    CLOTHING: "Pakaian",
    FOOD: "Makanan",
    BEVERAGE: "Minuman",
    ELECTRONIC: "Elektronik",
    SHOES: "Sepatu",
    SANDALS: "Sandal",
    all: "Semua",
};

export function getCategoryLabel(
    name: string,
    labelMap?: Record<string, string>
): string {
    if (!name || name === "all") return DEFAULT_CATEGORY_LABELS.all;
    return (
        labelMap?.[name] ??
        DEFAULT_CATEGORY_LABELS[name] ??
        name
            .replace(/_/g, " ")
            .toLowerCase()
            .replace(/\b\w/g, (c) => c.toUpperCase())
    );
}

export function buildCategoryLabelMap(
    items: { name: string; label: string }[]
): Record<string, string> {
    const map: Record<string, string> = { ...DEFAULT_CATEGORY_LABELS };
    for (const item of items) {
        map[item.name] = item.label;
    }
    return map;
}
