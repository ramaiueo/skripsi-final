import React from "react"
import NavbarComponentsHome from "../components/NavbarComponentsHome"
import CardProblems from "./aboutcomponents/CardProblems"
import CardSolution from "./aboutcomponents/CardSolution"
import dummyProblems from "../data/problemsData"
import ChainTrackWorks from "./aboutcomponents/ChainTrackWorks"
import Platforms from "./aboutcomponents/Platforms"
import AboutHero from "./aboutcomponents/AboutHero"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Tentang | ChainTrack",
    description:
        "Kenali ChainTrack — solusi keamanan pangan & ketertelusuran berbasis blockchain",
    icons: {
        icon: "/icon.png",
    },
    openGraph: {
        title: "Tentang - ChainTrack",
        description:
            "Kenali ChainTrack — solusi keamanan pangan & ketertelusuran berbasis blockchain",
        url: "https://chaintrack.id/about",
        images: [
            {
                url: "https://chaintrack.id/assets/icons/sucoffindo.png",
                width: 1200,
                height: 630,
                alt: "ChainTrack QR Scanner",
            },
        ],
    },
    robots: "index,follow",
}

const AboutUsPage = () => {
    return (
        <>
            <NavbarComponentsHome />
            <section
                id="InformationProduct"
                className="relative min-h-screen overflow-hidden pt-28 pb-20 sm:pb-24"
            >
                {/* Base — warm off-white, tidak silau */}
                <div
                    className="pointer-events-none absolute inset-0 bg-[#f4f5f7]"
                    aria-hidden
                />
                {/* Gradasi lembut vertikal */}
                <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#eef1f5] via-[#f6f7f9] to-[#eceff3]"
                    aria-hidden
                />
                {/* Aksen radial halus — depth tanpa kontras keras */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-90"
                    style={{
                        backgroundImage: `
                            radial-gradient(ellipse 90% 55% at 8% -5%, rgba(30, 58, 95, 0.055) 0%, transparent 58%),
                            radial-gradient(ellipse 70% 45% at 95% 8%, rgba(100, 116, 139, 0.04) 0%, transparent 52%),
                            radial-gradient(ellipse 80% 50% at 50% 105%, rgba(30, 58, 95, 0.035) 0%, transparent 55%)
                        `,
                    }}
                    aria-hidden
                />
                {/* Grain tipis agar tidak flat polos */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.18]"
                    style={{
                        backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
                        backgroundRepeat: "repeat",
                        backgroundSize: "128px 128px",
                    }}
                    aria-hidden
                />

                <div className="relative z-10 container mx-auto flex max-w-6xl flex-col gap-8 px-4 sm:gap-10 lg:px-8">
                    <AboutHero />
                    <CardProblems
                        title="Krisis Keamanan Pangan di Industri Global"
                        problems={dummyProblems}
                    />
                    <CardSolution
                        title="krisis keamanan pangan global"
                        problems={dummyProblems}
                    />
                    <ChainTrackWorks />
                    <Platforms />
                </div>
            </section>
        </>
    )
}

export default AboutUsPage
