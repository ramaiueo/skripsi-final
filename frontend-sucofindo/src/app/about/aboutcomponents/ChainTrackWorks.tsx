"use client"

import steps from "@/app/data/chainsData"
import AboutSection from "./AboutSection"

const ChainTrackWorks = () => {
    return (
        <AboutSection
            title="Cara Kerja ChainTrack"
            subtitle="Pelacakan produk dalam lima tahap, dari pabrik hingga konsumen"
        >
            <div className="relative ml-3 border-l-2 border-slate-200 pl-8 sm:ml-4 sm:pl-10">
                {steps.map((step) => (
                    <div key={step.id} className="relative pb-8 last:pb-0">
                        <span className="absolute -left-[calc(2rem+5px)] top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-blue-900 bg-white text-xs font-bold text-blue-900 sm:-left-[calc(2.5rem+5px)]">
                            {step.id}
                        </span>
                        <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
                            <h3 className="font-semibold text-slate-900">
                                {step.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {step.desc}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-10 rounded-xl border border-blue-200/80 bg-blue-50/50 px-5 py-5 sm:px-6 sm:py-6">
                <p className="font-semibold text-blue-950">
                    Satu kode QR untuk seluruh rantai distribusi
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    Pabrik, distributor, agen, retailer, dan konsumen memindai
                    kode QR yang sama. Setiap pemangku kepentingan memperbarui
                    catatan sesuai perannya, sehingga perjalanan produk tetap
                    utuh dan dapat diaudit.
                </p>
            </div>
        </AboutSection>
    )
}

export default ChainTrackWorks
