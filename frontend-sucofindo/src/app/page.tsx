"use client"

import NavbarComponentsHome from "./components/NavbarComponentsHome"
import HomeHero from "./components/HomeHero"

export default function Home() {
    return (
        <>
            <NavbarComponentsHome variant="hero" />
            <HomeHero />
        </>
    )
}
