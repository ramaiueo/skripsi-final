import Image from "next/image"
import type { ReactNode } from "react"

export default function SignInLayout({
    children,
}: Readonly<{
    children: ReactNode
}>) {
    return (
        <section
            id="SignIn"
            className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 px-4 py-12 sm:px-6 sm:py-16"
        >
            <div className="absolute inset-0">
                <Image
                    src="/assets/images/sucofindo-1.jpg"
                    fill
                    priority
                    className="object-cover object-center opacity-90"
                    alt="Background"
                    sizes="100vw"
                />
            </div>

            {/* Overlay biru lembut — foto tetap terlihat, tidak terlalu gelap */}
            <div
                className="absolute inset-0 bg-blue-900/35"
                aria-hidden
            />
            <div
                className="absolute inset-0 bg-gradient-to-br from-blue-800/25 via-slate-900/20 to-blue-900/30"
                aria-hidden
            />
            <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(147,197,253,0.12),transparent_55%)]"
                aria-hidden
            />

            <div className="relative z-10 w-full max-w-4xl">{children}</div>
        </section>
    )
}
