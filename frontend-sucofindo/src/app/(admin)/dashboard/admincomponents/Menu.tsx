"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { IoClose, IoMenu } from "react-icons/io5"

type MenuItem = {
    icon: string
    alt: string
    label: string
    href: string
}

type MenuGroup = {
    title: string
    items: MenuItem[]
}

const menuDashboards: MenuGroup[] = [
    {
        title: "Utama",
        items: [
            {
                icon: "/assets/icons/home.svg",
                alt: "Dashboard",
                label: "Dashboard",
                href: "/dashboard",
            },
        ],
    },
]

const factoryMenus: MenuGroup[] = [
    {
        title: "Pabrik",
        items: [
            {
                icon: "/assets/icons/factory.svg",
                alt: "Factory",
                label: "Print Label Barang",
                href: "/dashboard/print-label",
            },
            {
                icon: "/assets/icons/certificate.svg",
                alt: "QC Checklist",
                label: "QC Checklist",
                href: "/dashboard/qc-checklist",
            },
            {
                icon: "/assets/icons/pengecekkan-barang.svg",
                alt: "Pengecekkan Barang",
                label: "Pengecekkan Barang",
                href: "/dashboard/pengecekkan-barang",
            },
            {
                icon: "/assets/icons/delivery-white.svg",
                alt: "Pengiriman Barang",
                label: "Pengiriman Barang",
                href: "/dashboard/pengiriman-barang",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Stok Barang",
                label: "Stok Barang",
                href: "/dashboard/stok-barang",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Return Barang",
                label: "Return Barang",
                href: "/dashboard/return",
            },
            {
                icon: "/assets/icons/certificate.svg",
                alt: "Laporan Defect",
                label: "Laporan Defect",
                href: "/dashboard/laporan-defect",
            },
        ],
    },
]

const distributorMenus: MenuGroup[] = [
    {
        title: "Distributor",
        items: [
            {
                icon: "/assets/icons/notification.svg",
                alt: "Permintaan Barang",
                label: "Permintaan Barang",
                href: "/dashboard/permintaan-barang-distributor",
            },
            {
                icon: "/assets/icons/pengecekkan-barang.svg",
                alt: "Pengecekkan Barang",
                label: "Pengecekkan Barang",
                href: "/dashboard/pengecekkan-barang-distributor",
            },
            {
                icon: "/assets/icons/delivery-white.svg",
                alt: "Pengiriman Barang",
                label: "Pengiriman Barang",
                href: "/dashboard/pengiriman-barang-distributor",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Stok Barang",
                label: "Stok Barang",
                href: "/dashboard/stok-barang",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Return Barang",
                label: "Return Barang",
                href: "/dashboard/return",
            },
        ],
    },
]

const agentMenus: MenuGroup[] = [
    {
        title: "Agen",
        items: [
            {
                icon: "/assets/icons/notification.svg",
                alt: "Permintaan Barang",
                label: "Permintaan Barang",
                href: "/dashboard/permintaan-barang-agent",
            },
            {
                icon: "/assets/icons/pengecekkan-barang.svg",
                alt: "Pengecekkan Barang",
                label: "Pengecekkan Barang",
                href: "/dashboard/pengecekkan-barang-agent",
            },
            {
                icon: "/assets/icons/delivery-white.svg",
                alt: "Pengiriman Barang",
                label: "Pengiriman Barang",
                href: "/dashboard/pengiriman-barang-agent",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Stok Barang",
                label: "Stok Barang",
                href: "/dashboard/stok-barang",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Return Barang",
                label: "Return Barang",
                href: "/dashboard/return",
            },
        ],
    },
]

const retailMenus: MenuGroup[] = [
    {
        title: "Retail",
        items: [
            {
                icon: "/assets/icons/notification.svg",
                alt: "Permintaan Barang",
                label: "Permintaan Barang",
                href: "/dashboard/permintaan-barang-retail",
            },
            {
                icon: "/assets/icons/pengecekkan-barang.svg",
                alt: "Pengecekkan Barang",
                label: "Pengecekkan Barang",
                href: "/dashboard/pengecekkan-barang-retail",
            },
            {
                icon: "/assets/icons/certificate.svg",
                alt: "List Invoice",
                label: "List Invoice",
                href: "/dashboard/list-invoices",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "List Barang",
                label: "List Barang",
                href: "/dashboard/list-barang",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Stok Barang",
                label: "Stok Barang",
                href: "/dashboard/stok-barang",
            },
            {
                icon: "/assets/icons/shop.svg",
                alt: "Penjualan Customer",
                label: "Penjualan Customer",
                href: "/dashboard/penjualan-customer",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Return Barang",
                label: "Return Barang",
                href: "/dashboard/return",
            },
        ],
    },
]

const userManages: Record<string, MenuGroup[]> = {
    FACTORY: [
        {
            title: "Manajemen",
            items: [
                {
                    icon: "/assets/icons/user.svg",
                    alt: "Manage User",
                    label: "Manage Factory User",
                    href: "/dashboard/manage-user/FACTORY",
                },
            ],
        },
    ],
    DISTRIBUTOR: [
        {
            title: "Manajemen",
            items: [
                {
                    icon: "/assets/icons/user.svg",
                    alt: "Manage User",
                    label: "Manage Distributor User",
                    href: "/dashboard/manage-user/DISTRIBUTOR",
                },
            ],
        },
    ],
    AGENT: [
        {
            title: "Manajemen",
            items: [
                {
                    icon: "/assets/icons/user.svg",
                    alt: "Manage User",
                    label: "Manage Agent User",
                    href: "/dashboard/manage-user/AGENT",
                },
            ],
        },
    ],
    RETAIL: [
        {
            title: "Manajemen",
            items: [
                {
                    icon: "/assets/icons/user.svg",
                    alt: "Manage User",
                    label: "Manage Retail User",
                    href: "/dashboard/manage-user/RETAIL",
                },
            ],
        },
    ],
}

const superAdminMenus: MenuGroup[] = [
    {
        title: "Super Admin",
        items: [
            {
                icon: "/assets/icons/company.svg",
                alt: "Company Lists",
                label: "List Company",
                href: "/dashboard/list-company",
            },
            {
                icon: "/assets/icons/product.svg",
                alt: "Product Lists",
                label: "List Product",
                href: "/dashboard/list-product",
            },
            {
                icon: "/assets/icons/certificate.svg",
                alt: "Certificate Lists",
                label: "List Certificate",
                href: "/dashboard/list-certificate",
            },
            {
                icon: "/assets/icons/user.svg",
                alt: "Admin Lists",
                label: "List Admin",
                href: "/dashboard/list-admin",
            },
        ],
    },
]

function isLinkActive(pathname: string, href: string) {
    if (href === "/dashboard") return pathname === "/dashboard"
    return pathname === href || pathname.startsWith(`${href}/`)
}

function NavItem({
    item,
    isActive,
    onClick,
    nested = false,
}: {
    item: MenuItem
    isActive: boolean
    onClick?: () => void
    nested?: boolean
}) {
    return (
        <Link
            href={item.href}
            onClick={onClick}
            className={`group relative flex items-center gap-2.5 rounded-xl py-2 transition-all duration-200 ${
                nested ? "pl-2.5 pr-2" : "px-2.5"
            } ${
                isActive
                    ? "bg-gradient-to-r from-cyan-500/20 via-blue-500/15 to-transparent text-white shadow-sm ring-1 ring-inset ring-cyan-400/25"
                    : "text-blue-100/80 hover:bg-white/[0.07] hover:text-white"
            }`}
        >
            {isActive && (
                <span
                    className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                    aria-hidden
                />
            )}
            <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                        ? "bg-cyan-400/20 ring-1 ring-cyan-400/30"
                        : "bg-white/[0.06] group-hover:bg-white/10"
                }`}
            >
                <Image
                    src={item.icon}
                    width={17}
                    height={17}
                    alt={item.alt}
                    className={`opacity-90 ${isActive ? "brightness-110" : ""}`}
                />
            </span>
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium leading-tight">
                {item.label}
            </span>
        </Link>
    )
}

function SidebarNav({
    menus,
    onItemClick,
}: {
    menus: MenuGroup[]
    onItemClick?: () => void
}) {
    const pathname = usePathname()

    return (
        <nav className="flex flex-col gap-4 pb-2">
            {menus.map((menu) => (
                <div key={menu.title} className="flex flex-col gap-0.5">
                    {menu.items.length > 1 && (
                        <p className="mb-1 flex items-center gap-2 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200/55">
                            <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/50"
                                aria-hidden
                            />
                            {menu.title}
                        </p>
                    )}
                    {menu.items.map((item) => (
                        <NavItem
                            key={item.href}
                            item={item}
                            isActive={isLinkActive(pathname, item.href)}
                            onClick={onItemClick}
                            nested={menu.items.length > 1}
                        />
                    ))}
                </div>
            ))}
        </nav>
    )
}

type MenuProps = {
    variant: "desktop" | "mobile"
}

function buildMenusFromUser(user: {
    role: string
    subRole?: string
}): MenuGroup[] {
    const menus: MenuGroup[] = [...menuDashboards]

    if (user.role === "SUPERADMIN") menus.push(...superAdminMenus)
    if (user.role === "FACTORY") {
        menus.push(...factoryMenus)
        if (user.subRole === "ADMIN") menus.push(...userManages.FACTORY)
    }
    if (user.role === "DISTRIBUTOR") {
        menus.push(...distributorMenus)
        if (user.subRole === "ADMIN") menus.push(...userManages.DISTRIBUTOR)
    }
    if (user.role === "AGENT") {
        menus.push(...agentMenus)
        if (user.subRole === "ADMIN") menus.push(...userManages.AGENT)
    }
    if (user.role === "RETAIL") {
        menus.push(...retailMenus)
        if (user.subRole === "ADMIN") menus.push(...userManages.RETAIL)
    }

    return menus
}

function MenuSkeleton() {
    return (
        <div className="flex flex-col gap-3 px-1" aria-hidden>
            {[1, 2, 3, 4].map((i) => (
                <div
                    key={i}
                    className="h-10 animate-pulse rounded-xl bg-white/10"
                />
            ))}
        </div>
    )
}

const Menu = ({ variant }: MenuProps) => {
    const [mounted, setMounted] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [menusToRender, setMenusToRender] = useState<MenuGroup[]>(menuDashboards)
    const mobileMenuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setMounted(true)
        const userJson = localStorage.getItem("user")
        if (!userJson) return

        const user = JSON.parse(userJson)
        const menus = buildMenusFromUser(user)

        setMenusToRender(menus)
    }, [])

    const closeMobileMenu = () => setIsMobileMenuOpen(false)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                mobileMenuRef.current &&
                !mobileMenuRef.current.contains(event.target as Node)
            ) {
                closeMobileMenu()
            }
        }

        if (isMobileMenuOpen) {
            document.addEventListener("mousedown", handleClickOutside)
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "auto"
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
            document.body.style.overflow = "auto"
        }
    }, [isMobileMenuOpen])

    if (!mounted) {
        if (variant === "desktop") return <MenuSkeleton />
        return null
    }

    if (variant === "desktop") {
        return (
            <SidebarNav menus={menusToRender} />
        )
    }

    return (
        <>
            <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-blue-200/40 bg-white/70 px-4 py-3 backdrop-blur-md lg:hidden">
                <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-indigo-950 text-white shadow-md transition-transform active:scale-95"
                    aria-label="Buka menu"
                >
                    <IoMenu className="h-5 w-5" />
                </button>
                <div>
                    <p className="text-sm font-bold text-blue-950">ChainTrack</p>
                    <p className="text-xs text-slate-500">Dashboard Bisnis</p>
                </div>
            </div>

            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                    onClick={closeMobileMenu}
                    aria-hidden
                />
            )}

            <div
                ref={mobileMenuRef}
                className={`fixed top-0 left-0 z-50 flex h-full w-[min(288px,88vw)] flex-col border-r border-white/[0.08] bg-gradient-to-b from-slate-950 via-blue-950 to-indigo-950 shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex shrink-0 items-center justify-between px-4 pt-5 pb-3">
                    <Link
                        href="/dashboard"
                        onClick={closeMobileMenu}
                        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                            <Image
                                src="/assets/icons/sucoffindo.png"
                                width={28}
                                height={28}
                                alt="Logo"
                            />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-white">
                                ChainTrack
                            </p>
                            <p className="truncate text-[11px] text-cyan-200/70">
                                Dashboard Bisnis
                            </p>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={closeMobileMenu}
                        className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/15"
                        aria-label="Tutup menu"
                    >
                        <IoClose className="h-5 w-5" />
                    </button>
                </div>

                <div className="sidebar-scroll sidebar-scroll-fade min-h-0 flex-1 overflow-y-auto px-3 py-2">
                    <SidebarNav
                        menus={menusToRender}
                        onItemClick={closeMobileMenu}
                    />
                </div>

                <div className="shrink-0 px-4 pb-4">
                    <div className="mb-2 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
                    <p className="text-center text-[10px] font-medium uppercase tracking-[0.2em] text-blue-300/45">
                        Food Traceability
                    </p>
                </div>
            </div>
        </>
    )
}

export default Menu
