"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { IoChevronForward } from "react-icons/io5"

const SEGMENT_LABELS: Record<string, string> = {
    "scan-product": "Scan Produk",
}

const Path = () => {
    const pathname = usePathname()
    const pathSegments = pathname.split("/").filter(Boolean)

    if (pathSegments.length === 0) return null

    return (
        <nav
            className="flex flex-wrap items-center gap-1 text-sm text-slate-500"
            aria-label="Breadcrumb"
        >
            {pathSegments.map((segment, index) => {
                const href = "/" + pathSegments.slice(0, index + 1).join("/")
                const isLast = index === pathSegments.length - 1
                const label =
                    SEGMENT_LABELS[segment] ??
                    (segment.length > 20
                        ? `${segment.slice(0, 8)}…`
                        : decodeURIComponent(segment))

                return (
                    <span key={href} className="flex items-center gap-1">
                        {index > 0 && (
                            <IoChevronForward
                                className="h-3.5 w-3.5 shrink-0 text-slate-300"
                                aria-hidden
                            />
                        )}
                        {isLast ? (
                            <span className="font-medium text-blue-900">
                                {label}
                            </span>
                        ) : (
                            <Link
                                href={href}
                                className="font-medium text-blue-600 transition-colors hover:text-blue-800"
                            >
                                {label}
                            </Link>
                        )}
                    </span>
                )
            })}
        </nav>
    )
}

export default Path
