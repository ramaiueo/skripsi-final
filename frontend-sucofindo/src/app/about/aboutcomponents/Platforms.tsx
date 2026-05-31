"use client"

import features from "@/app/data/platformsData"
import AboutSection from "./AboutSection"

const Platforms = () => {
    return (
        <AboutSection
            title="Fitur Platform"
            subtitle="Dua portal utama — untuk konsumen dan pelaku bisnis di rantai distribusi"
        >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {features.map((f) => (
                    <article
                        key={f.id}
                        className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm"
                    >
                        <h3 className="border-b border-slate-100 pb-3 text-lg font-semibold text-slate-900">
                            {f.title}
                        </h3>
                        <ul className="mt-4 flex-1 space-y-3">
                            {f.points.map((p, idx) => (
                                <li
                                    key={idx}
                                    className="flex gap-2.5 text-sm leading-relaxed text-slate-600"
                                >
                                    <span
                                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-900"
                                        aria-hidden
                                    />
                                    <span>
                                        <span className="font-medium text-slate-800">
                                            {p.label}
                                        </span>
                                        {" — "}
                                        {p.desc}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </AboutSection>
    )
}

export default Platforms
