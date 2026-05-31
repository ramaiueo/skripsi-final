"use client"

import Image from "next/image"
import AboutSection from "./AboutSection"

type Problems = {
    id: number
    name: string
    description: string
    image: string
    imageAlt?: string
}

type ProblemsProps = {
    title: string
    problems: Problems[]
}

const CardProblems: React.FC<ProblemsProps> = ({ title, problems }) => {
    return (
        <AboutSection title="Masalah Keamanan Pangan" subtitle={title}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {problems.map((problem) => (
                    <article
                        key={problem.id}
                        className="group overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
                    >
                        <div className="relative h-44 overflow-hidden bg-slate-100">
                            <Image
                                src={problem.image}
                                alt={problem.imageAlt ?? problem.name}
                                width={400}
                                height={220}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                            <span className="absolute left-4 top-4 rounded-md bg-white/95 px-2 py-1 text-xs font-semibold tabular-nums text-blue-900 shadow-sm">
                                {String(problem.id).padStart(2, "0")}
                            </span>
                        </div>
                        <div className="p-5">
                            <h3 className="font-semibold leading-snug text-slate-900">
                                {problem.name}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                {problem.description}
                            </p>
                        </div>
                    </article>
                ))}
            </div>
        </AboutSection>
    )
}

export default CardProblems
