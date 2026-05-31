"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { IoMenu, IoClose } from "react-icons/io5"

type NavbarVariant = "light" | "hero"

const linkClass = (variant: NavbarVariant, active?: boolean) => {
    if (variant === "hero") {
        return `text-sm font-semibold capitalize transition-colors ${
            active ? "text-white" : "text-white/90 hover:text-white"
        }`
    }
    return `text-sm font-semibold capitalize text-blue-900 hover:text-blue-700`
}

const underlineClass = (variant: NavbarVariant) =>
    variant === "hero"
        ? "absolute left-0 h-[2px] w-0 bg-white transition-all duration-300 ease-in-out group-hover:w-full"
        : "absolute left-0 h-[2px] w-0 bg-blue-900 transition-all duration-300 ease-in-out group-hover:w-full"

const NavbarComponentsHome = ({
    variant = "light",
}: {
    variant?: NavbarVariant
}) => {
    const [isOpen, setIsOpen] = useState(false)
    const isHero = variant === "hero"

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 mx-auto flex max-w-11/12 items-center justify-between rounded-2xl px-4 py-3 backdrop-blur-xl transition-colors lg:px-8 ${
                isHero
                    ? "mt-5 border border-white/15 bg-white/10 shadow-lg shadow-blue-950/20"
                    : "mt-5 border border-slate-200/80 bg-white/90 shadow-sm"
            }`}
        >
            <div className="flex items-center">
                <Link href="/" className="flex items-center gap-3">
                    <Image
                        src="/assets/icons/sucoffindo.png"
                        alt="Sucofindo Logo"
                        width={40}
                        height={40}
                        className="cursor-pointer"
                    />
                    <span
                        className={`font-semibold ${
                            isHero ? "text-white" : "text-blue-900"
                        }`}
                    >
                        Sucofindo
                    </span>
                </Link>
            </div>

            <div className="hidden items-center space-x-8 md:flex">
                <Link href="/" className="relative group">
                    <span className={linkClass(variant)}>Home</span>
                    <div className={underlineClass(variant)} />
                </Link>
                <Link href="/about" className="relative group">
                    <span className={linkClass(variant)}>About</span>
                    <div className={underlineClass(variant)} />
                </Link>
                <Link href="/scan-product" className="relative group">
                    <span className={linkClass(variant)}>Scan Product</span>
                    <div className={underlineClass(variant)} />
                </Link>
                <Link
                    href="/sign-in"
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                        isHero
                            ? "border border-white/30 bg-white text-blue-950 hover:bg-cyan-50"
                            : "border-2 border-white bg-blue-900 text-white hover:border-blue-900 hover:bg-white hover:text-blue-900"
                    }`}
                >
                    Sign in as Business
                </Link>
            </div>

            <div className="flex items-center md:hidden">
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="focus:outline-none"
                    aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                    aria-expanded={isOpen}
                >
                    {isOpen ? (
                        <IoClose
                            className={`h-7 w-7 ${isHero ? "text-white" : "text-blue-900"}`}
                            aria-hidden
                        />
                    ) : isHero ? (
                        <IoMenu className="h-7 w-7 text-white" aria-hidden />
                    ) : (
                        <Image
                            src="/assets/icons/hamburger-blue.svg"
                            alt=""
                            width={28}
                            height={28}
                        />
                    )}
                </button>
            </div>

            {isOpen && (
                <div
                    className={`absolute top-[calc(100%+0.5rem)] right-0 flex w-52 flex-col space-y-4 rounded-xl p-4 shadow-xl md:hidden ${
                        isHero
                            ? "border border-white/15 bg-blue-950/95 backdrop-blur-xl"
                            : "bg-white"
                    }`}
                >
                    <Link
                        href="/"
                        className={linkClass(variant)}
                        onClick={() => setIsOpen(false)}
                    >
                        Home
                    </Link>
                    <Link
                        href="/about"
                        className={linkClass(variant)}
                        onClick={() => setIsOpen(false)}
                    >
                        About
                    </Link>
                    <Link
                        href="/scan-product"
                        className={linkClass(variant)}
                        onClick={() => setIsOpen(false)}
                    >
                        Scan Product
                    </Link>
                    <Link
                        href="/sign-in"
                        className={`rounded-full px-4 py-2 text-center text-sm font-semibold transition ${
                            isHero
                                ? "bg-white text-blue-950"
                                : "border-2 border-white bg-blue-900 text-white"
                        }`}
                        onClick={() => setIsOpen(false)}
                    >
                        Sign in as Business
                    </Link>
                </div>
            )}
        </nav>
    )
}

export default NavbarComponentsHome
