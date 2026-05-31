import Image from "next/image"
import { aboutHeroImage } from "@/app/data/aboutImages"
import AboutRevealPanel from "./AboutRevealPanel"

const HIGHLIGHTS = [
    { label: "Pemangku rantai", value: "5 pihak" },
    { label: "Identifikasi produk", value: "1 kode QR" },
    { label: "Pencatatan data", value: "Blockchain" },
] as const

const AboutHero = () => {
    return (
        <AboutRevealPanel className="lg:grid lg:grid-cols-[1fr_320px] lg:items-center lg:gap-12">
            <div>
                <p className="text-sm font-medium uppercase tracking-[0.14em] text-blue-900">
                    Tentang ChainTrack
                </p>

                <div className="mt-4 flex gap-4">
                    <div
                        className="mt-1 w-1 shrink-0 rounded-full bg-blue-900"
                        aria-hidden
                    />
                    <div>
                        <h1 className="max-w-xl text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
                            Keamanan pangan dan ketertelusuran produk berbasis
                            blockchain
                        </h1>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                            Platform digital untuk melacak perjalanan produk
                            pangan dari pabrik hingga konsumen. Setiap
                            perpindahan barang tercatat sehingga data tetap
                            transparan dan sulit dimanipulasi.
                        </p>
                    </div>
                </div>

                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-slate-200 pt-6">
                    {HIGHLIGHTS.map((item) => (
                        <div key={item.label}>
                            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                {item.label}
                            </dt>
                            <dd className="mt-0.5 text-lg font-semibold text-slate-900">
                                {item.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div className="relative mx-auto mt-10 w-full max-w-sm lg:mt-0 lg:max-w-none">
                <div className="overflow-hidden rounded-xl border border-slate-200/90 bg-slate-50 shadow-sm">
                    <div className="relative aspect-[4/3] sm:aspect-square">
                        <Image
                            src={aboutHeroImage.src}
                            alt={aboutHeroImage.alt}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 320px"
                            priority
                        />
                    </div>
                </div>
                <p className="mt-3 text-center text-xs text-slate-500 lg:text-left">
                    {aboutHeroImage.caption}
                </p>
            </div>
        </AboutRevealPanel>
    )
}

export default AboutHero
