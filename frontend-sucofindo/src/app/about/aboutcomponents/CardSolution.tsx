"use client"

import AboutSection from "./AboutSection"
import AboutImageFrame from "./AboutImageFrame"
import { aboutSolutionImage } from "@/app/data/aboutImages"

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

const CardSolution: React.FC<ProblemsProps> = ({ title, problems }) => {
    return (
        <AboutSection
            title="Solusi ChainTrack"
            subtitle={`Menjawab ${title} dengan ketertelusuran penuh dan pencatatan di blockchain`}
        >
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-14">
                <ul className="space-y-4">
                    {problems.map((item) => (
                        <li
                            key={item.id}
                            className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm"
                        >
                            <div className="flex gap-3">
                                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-900 text-xs font-semibold text-white">
                                    {item.id}
                                </span>
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {item.name}
                                    </h3>
                                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>

                <figure className="lg:sticky lg:top-28">
                    <div className="overflow-hidden rounded-xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
                        <AboutImageFrame
                            src={aboutSolutionImage.src}
                            alt={aboutSolutionImage.alt}
                            variant={aboutSolutionImage.variant}
                            sizes="(max-width: 1024px) 100vw, 480px"
                        />
                    </div>
                    <figcaption className="mt-4 rounded-lg border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm leading-relaxed text-slate-700">
                        <span className="font-semibold text-blue-950">
                            Ketertelusuran ujung ke ujung.
                        </span>{" "}
                        Dari pabrik hingga konsumen, setiap tahap tercatat dan
                        dapat diverifikasi melalui kode QR.
                    </figcaption>
                </figure>
            </div>
        </AboutSection>
    )
}

export default CardSolution
