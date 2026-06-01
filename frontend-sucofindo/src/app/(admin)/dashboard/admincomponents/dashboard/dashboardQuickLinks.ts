import type { IconType } from "react-icons"
import {
    IoBusinessOutline,
    IoCubeOutline,
    IoRibbonOutline,
    IoPeopleOutline,
    IoNotificationsOutline,
    IoQrCodeOutline,
    IoSearchOutline,
    IoAirplaneOutline,
    IoCartOutline,
    IoReceiptOutline,
    IoBagOutline,
    IoPersonAddOutline,
    IoReturnDownBackOutline,
    IoStatsChartOutline,
    IoCheckmarkDoneOutline,
} from "react-icons/io5"

export type QuickLinkItem = {
    href: string
    label: string
    description: string
    icon: IconType
    accent: "blue" | "cyan" | "violet" | "emerald" | "amber" | "rose"
}

const ACCENTS = {
    blue: "from-blue-500 to-blue-700",
    cyan: "from-cyan-500 to-blue-600",
    violet: "from-violet-500 to-indigo-600",
    emerald: "from-emerald-500 to-teal-600",
    amber: "from-amber-500 to-orange-600",
    rose: "from-rose-500 to-pink-600",
} as const

export function getQuickLinkAccentClass(accent: QuickLinkItem["accent"]) {
    return ACCENTS[accent]
}

const superAdmin: QuickLinkItem[] = [
    {
        href: "/dashboard/list-company",
        label: "List Company",
        description: "Kelola perusahaan mitra chain",
        icon: IoBusinessOutline,
        accent: "blue",
    },
    {
        href: "/dashboard/list-product",
        label: "List Product",
        description: "Produk & data pabrik",
        icon: IoCubeOutline,
        accent: "cyan",
    },
    {
        href: "/dashboard/list-certificate",
        label: "List Certificate",
        description: "Sertifikasi produk",
        icon: IoRibbonOutline,
        accent: "violet",
    },
    {
        href: "/dashboard/list-admin",
        label: "List Admin",
        description: "Akun administrator",
        icon: IoPeopleOutline,
        accent: "emerald",
    },
]

const stockLink = (): QuickLinkItem => ({
    href: "/dashboard/stok-barang",
    label: "Stok Barang",
    description: "Inventory management per produk",
    icon: IoCubeOutline,
    accent: "cyan",
})

const returnLink = (): QuickLinkItem => ({
    href: "/dashboard/return",
    label: "Return Barang",
    description: "Kelola return barang rusak/expired",
    icon: IoReturnDownBackOutline,
    accent: "rose",
})

const defectReportLink = (): QuickLinkItem => ({
    href: "/dashboard/laporan-defect",
    label: "Laporan Defect",
    description: "Analisis return & defect produk",
    icon: IoStatsChartOutline,
    accent: "amber",
})

const factoryOps: QuickLinkItem[] = [
    {
        href: "/dashboard/print-label",
        label: "Print Label",
        description: "Cetak QR label produk",
        icon: IoQrCodeOutline,
        accent: "emerald",
    },
    {
        href: "/dashboard/qc-checklist",
        label: "QC Checklist",
        description: "Pemeriksaan kualitas sebelum kirim",
        icon: IoCheckmarkDoneOutline,
        accent: "violet",
    },
    {
        href: "/dashboard/pengecekkan-barang",
        label: "Pengecekkan Barang",
        description: "Verifikasi invoice lolos QC",
        icon: IoSearchOutline,
        accent: "amber",
    },
    {
        href: "/dashboard/pengiriman-barang",
        label: "Pengiriman Barang",
        description: "Kirim ke distributor",
        icon: IoAirplaneOutline,
        accent: "rose",
    },
]

function distributorOps(): QuickLinkItem[] {
    return [
        {
            href: "/dashboard/permintaan-barang-distributor",
            label: "Permintaan Barang",
            description: "Request dari agent",
            icon: IoNotificationsOutline,
            accent: "violet",
        },
        {
            href: "/dashboard/pengecekkan-barang-distributor",
            label: "Pengecekkan Barang",
            description: "Cek invoice masuk",
            icon: IoSearchOutline,
            accent: "amber",
        },
        {
            href: "/dashboard/pengiriman-barang-distributor",
            label: "Pengiriman Barang",
            description: "Kirim ke agent",
            icon: IoAirplaneOutline,
            accent: "rose",
        },
    ]
}

function agentOps(): QuickLinkItem[] {
    return [
        {
            href: "/dashboard/permintaan-barang-agent",
            label: "Permintaan Barang",
            description: "Request dari retail",
            icon: IoNotificationsOutline,
            accent: "violet",
        },
        {
            href: "/dashboard/pengecekkan-barang-agent",
            label: "Pengecekkan Barang",
            description: "Cek invoice masuk",
            icon: IoSearchOutline,
            accent: "amber",
        },
        {
            href: "/dashboard/pengiriman-barang-agent",
            label: "Pengiriman Barang",
            description: "Kirim ke retail",
            icon: IoAirplaneOutline,
            accent: "rose",
        },
    ]
}

function retailOps(): QuickLinkItem[] {
    return [
        {
            href: "/dashboard/permintaan-barang-retail",
            label: "Permintaan Barang",
            description: "Permintaan stok",
            icon: IoNotificationsOutline,
            accent: "violet",
        },
        {
            href: "/dashboard/pengecekkan-barang-retail",
            label: "Pengecekkan Barang",
            description: "Verifikasi penerimaan",
            icon: IoSearchOutline,
            accent: "amber",
        },
        {
            href: "/dashboard/list-invoices",
            label: "List Invoice",
            description: "Riwayat invoice",
            icon: IoReceiptOutline,
            accent: "blue",
        },
        {
            href: "/dashboard/list-barang",
            label: "List Barang",
            description: "Stok di toko",
            icon: IoBagOutline,
            accent: "cyan",
        },
        {
            href: "/dashboard/penjualan-customer",
            label: "Penjualan Customer",
            description: "Catat penjualan ke konsumen",
            icon: IoCartOutline,
            accent: "emerald",
        },
    ]
}

const manageUserLink = (role: string): QuickLinkItem => ({
    href: `/dashboard/manage-user/${role}`,
    label: "Manage User",
    description: "Kelola pengguna perusahaan",
    icon: IoPersonAddOutline,
    accent: "violet",
})

export function getQuickLinksForUser(user: {
    role: string
    subRole?: string | null
}): { section: string; links: QuickLinkItem[] }[] {
    const sections: { section: string; links: QuickLinkItem[] }[] = []

    if (user.role === "SUPERADMIN") {
        sections.push({ section: "Super Admin", links: superAdmin })
        return sections
    }

    if (user.role === "FACTORY") {
        sections.push({
            section: "Operasional Pabrik",
            links: [...factoryOps, stockLink(), returnLink(), defectReportLink()],
        })
        if (user.subRole === "ADMIN") {
            sections.push({
                section: "Manajemen",
                links: [manageUserLink("FACTORY")],
            })
        }
        return sections
    }

    if (user.role === "DISTRIBUTOR") {
        sections.push({
            section: "Distributor",
            links: [...distributorOps(), stockLink(), returnLink()],
        })
        if (user.subRole === "ADMIN") {
            sections.push({
                section: "Manajemen",
                links: [manageUserLink("DISTRIBUTOR")],
            })
        }
        return sections
    }

    if (user.role === "AGENT") {
        sections.push({
            section: "Agen",
            links: [...agentOps(), stockLink(), returnLink()],
        })
        if (user.subRole === "ADMIN") {
            sections.push({
                section: "Manajemen",
                links: [manageUserLink("AGENT")],
            })
        }
        return sections
    }

    if (user.role === "RETAIL") {
        sections.push({
            section: "Retail",
            links: [...retailOps(), stockLink(), returnLink()],
        })
        if (user.subRole === "ADMIN") {
            sections.push({
                section: "Manajemen",
                links: [manageUserLink("RETAIL")],
            })
        }
        return sections
    }

    return sections
}
