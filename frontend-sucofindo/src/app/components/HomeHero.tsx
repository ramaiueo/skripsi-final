import Image from "next/image"
import Link from "next/link"
import { IoQrCodeOutline, IoInformationCircleOutline } from "react-icons/io5"

export default function HomeHero() {
    return (
        <section
            id="Home"
            className="relative min-h-screen overflow-hidden"
        >
            <Image
                src="/assets/images/sucofindo-2.png"
                alt="Latar operasional Sucofindo"
                fill
                priority
                className="object-cover object-center"
                sizes="100vw"
            />

            <div
                className="absolute inset-0 bg-gradient-to-r from-blue-950/92 via-blue-950/60 to-blue-900/20"
                aria-hidden
            />
            <div
                className="absolute inset-0 bg-gradient-to-t from-blue-950/65 via-transparent to-transparent"
                aria-hidden
            />

            <div className="relative z-10 flex min-h-screen flex-col justify-center px-4 pb-16 pt-32 md:px-8 lg:px-12 lg:pt-36">
                <div className="container mx-auto max-w-6xl">
                    <div className="max-w-2xl">
                        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-blue-200/80">
                            Sucofindo · ChainTrack
                        </p>

                        <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
                            ChainTrack
                        </h1>
                        <p className="mt-4 text-lg text-blue-100 sm:text-xl">
                            Lacak perjalanan produk pangan dari pabrik hingga
                            konsumen
                        </p>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100/85">
                            Platform ketertelusuran berbasis blockchain untuk
                            mencatat setiap perpindahan barang. Data tercatat
                            dan dapat diverifikasi melalui scan QR code.
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Link
                                href="/scan-product"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-blue-950 transition-colors hover:bg-blue-50"
                            >
                                <IoQrCodeOutline
                                    className="h-5 w-5"
                                    aria-hidden
                                />
                                Scan Produk
                            </Link>
                            <Link
                                href="/about"
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/35 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/55 hover:bg-white/10"
                            >
                                <IoInformationCircleOutline
                                    className="h-5 w-5"
                                    aria-hidden
                                />
                                Tentang Kami
                            </Link>
                        </div>

                        <p className="mt-10 text-sm text-blue-200/70">
                            Keamanan pangan · Ketertelusuran blockchain ·
                            Recall produk
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
