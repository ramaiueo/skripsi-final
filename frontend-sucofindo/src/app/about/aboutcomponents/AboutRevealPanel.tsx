import type { ReactNode } from "react"

type Props = {
    children: ReactNode
    className?: string
}

export default function AboutRevealPanel({ children, className = "" }: Props) {
    return (
        <div
            className={[
                "relative rounded-2xl border border-slate-200/90 bg-white px-6 py-10 shadow-[0_4px_24px_rgba(15,23,42,0.06)] sm:px-8 sm:py-12",
                className,
            ].join(" ")}
        >
            {children}
        </div>
    )
}
