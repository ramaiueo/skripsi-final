/** Judul halaman dashboard berdasarkan pathname (paling spesifik dulu). */
const PAGE_RULES: { match: (path: string) => boolean; title: string }[] = [
    { match: (p) => p === "/dashboard", title: "Dashboard" },

    // Super Admin
    { match: (p) => /\/list-company\/create$/.test(p), title: "Buat Company" },
    { match: (p) => /\/list-company\/[^/]+\/chain$/.test(p), title: "Atur Rantai Mitra" },
    { match: (p) => /\/list-company\/[^/]+\/update$/.test(p), title: "Edit Company" },
    { match: (p) => p.startsWith("/dashboard/list-company"), title: "List Company" },

    { match: (p) => /\/list-product\/create$/.test(p), title: "Buat Produk" },
    { match: (p) => /\/list-product\/[^/]+\/update$/.test(p), title: "Edit Produk" },
    { match: (p) => p.startsWith("/dashboard/list-product"), title: "List Product" },

    { match: (p) => /\/list-certificate\/create$/.test(p), title: "Buat Certificate" },
    { match: (p) => /\/list-certificate\/[^/]+\/update$/.test(p), title: "Edit Certificate" },
    { match: (p) => p.startsWith("/dashboard/list-certificate"), title: "List Certificate" },

    { match: (p) => /\/list-admin\/create$/.test(p), title: "Buat Admin" },
    { match: (p) => /\/list-admin\/[^/]+\/update$/.test(p), title: "Edit Admin" },
    { match: (p) => p.startsWith("/dashboard/list-admin"), title: "List Admin" },

    // Manage user
    { match: (p) => /\/manage-user\/[^/]+\/create$/.test(p), title: "Buat User" },
    { match: (p) => /\/manage-user\/[^/]+\/[^/]+\/update$/.test(p), title: "Edit User" },
    { match: (p) => p.startsWith("/dashboard/manage-user"), title: "Manage User" },

    { match: (p) => p.startsWith("/dashboard/stok-barang"), title: "Stok Barang" },

    // Factory
    { match: (p) => /\/print-label\/[^/]+$/.test(p), title: "Detail Print Label" },
    { match: (p) => p.startsWith("/dashboard/print-label"), title: "Print Label Barang" },
    { match: (p) => /\/qc-checklist\/[^/]+$/.test(p), title: "Form QC Checklist" },
    { match: (p) => p.startsWith("/dashboard/qc-checklist"), title: "QC Checklist" },
    { match: (p) => /\/pengecekkan-barang\/[^/]+$/.test(p) && !p.includes("distributor") && !p.includes("agent") && !p.includes("retail"), title: "Detail Pengecekkan Barang" },
    { match: (p) => p === "/dashboard/pengecekkan-barang", title: "Pengecekkan Barang" },
    { match: (p) => /\/pengiriman-barang\/[^/]+$/.test(p) && !p.includes("distributor") && !p.includes("agent"), title: "Detail Pengiriman Barang" },
    { match: (p) => p === "/dashboard/pengiriman-barang", title: "Pengiriman Barang" },
    { match: (p) => /\/permintaan-barang-distributor\/[^/]+$/.test(p), title: "Detail Permintaan Barang" },
    { match: (p) => p.startsWith("/dashboard/permintaan-barang-distributor"), title: "Permintaan Barang" },
    { match: (p) => /\/pengecekkan-barang-distributor\/[^/]+$/.test(p), title: "Detail Pengecekkan Barang" },
    { match: (p) => p.startsWith("/dashboard/pengecekkan-barang-distributor"), title: "Pengecekkan Barang" },
    { match: (p) => /\/pengiriman-barang-distributor\/[^/]+$/.test(p), title: "Detail Pengiriman Barang" },
    { match: (p) => p.startsWith("/dashboard/pengiriman-barang-distributor"), title: "Pengiriman Barang" },

    // Agent
    { match: (p) => /\/permintaan-barang-agent\/[^/]+$/.test(p), title: "Detail Permintaan Barang" },
    { match: (p) => p.startsWith("/dashboard/permintaan-barang-agent"), title: "Permintaan Barang" },
    { match: (p) => /\/pengecekkan-barang-agent\/[^/]+$/.test(p), title: "Detail Pengecekkan Barang" },
    { match: (p) => p.startsWith("/dashboard/pengecekkan-barang-agent"), title: "Pengecekkan Barang" },
    { match: (p) => /\/pengiriman-barang-agent\/[^/]+$/.test(p), title: "Detail Pengiriman Barang" },
    { match: (p) => p.startsWith("/dashboard/pengiriman-barang-agent"), title: "Pengiriman Barang" },

    // Retail
    { match: (p) => /\/permintaan-barang-retail\/[^/]+$/.test(p), title: "Detail Permintaan Barang" },
    { match: (p) => p.startsWith("/dashboard/permintaan-barang-retail"), title: "Permintaan Barang" },
    { match: (p) => /\/pengecekkan-barang-retail\/[^/]+$/.test(p), title: "Detail Pengecekkan Barang" },
    { match: (p) => p.startsWith("/dashboard/pengecekkan-barang-retail"), title: "Pengecekkan Barang" },
    { match: (p) => /\/list-invoices\/[^/]+$/.test(p), title: "Detail Invoice" },
    { match: (p) => p.startsWith("/dashboard/list-invoices"), title: "List Invoice" },
    { match: (p) => /\/list-barang\/[^/]+$/.test(p), title: "Detail Barang" },
    { match: (p) => p.startsWith("/dashboard/list-barang"), title: "List Barang" },
    { match: (p) => p.includes("penjualan-customer/create"), title: "Buat Penjualan" },
    { match: (p) => p.startsWith("/dashboard/penjualan-customer"), title: "Penjualan Customer" },
    { match: (p) => p.startsWith("/dashboard/return"), title: "Return Barang" },
    { match: (p) => p.startsWith("/dashboard/laporan-defect"), title: "Laporan Defect" },
]

export function getDashboardPageTitle(pathname: string): string {
    const path = pathname.split("?")[0]
    for (const rule of PAGE_RULES) {
        if (rule.match(path)) return rule.title
    }
    return "Dashboard"
}

export function formatUserRoleLabel(role?: string, subRole?: string | null): string {
    const roleLabel = role?.replace(/_/g, " ") ?? ""
    if (subRole) return `${roleLabel} · ${subRole}`
    return roleLabel
}
