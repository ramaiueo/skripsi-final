import type { ReactNode } from "react"
import AboutRevealPanel from "./AboutRevealPanel"

type AboutSectionProps = {
    title: string
    subtitle?: string
    children: ReactNode
    className?: string
}

const AboutSection = ({
    title,
    subtitle,
    children,
    className = "",
}: AboutSectionProps) => {
    return (
        <AboutRevealPanel className={className}>
            <header className="mb-8 sm:mb-10">
                <div className="flex items-start gap-4">
                    <div
                        className="mt-1.5 h-9 w-1 shrink-0 rounded-full bg-blue-900"
                        aria-hidden
                    />
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="mt-2 max-w-3xl text-base leading-relaxed text-slate-600">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
            </header>
            {children}
        </AboutRevealPanel>
    )
}

export default AboutSection
