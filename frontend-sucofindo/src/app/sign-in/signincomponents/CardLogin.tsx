"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/app/hooks/useAuth"
import { useRouter } from "next/navigation"
import { toast } from "react-hot-toast"
import {
    IoMailOutline,
    IoLockClosedOutline,
    IoEyeOutline,
    IoEyeOffOutline,
    IoArrowForward,
} from "react-icons/io5"
import SignInExperience from "./SignInExperience"
import { signIn } from "./signInStyles"

const CardLogin = () => {
    const { login, loading, error } = useAuth()
    const [form, setForm] = useState({ email: "", password: "" })
    const router = useRouter()
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const user = await login(form.email, form.password)
            if (user) {
                toast.success("Login berhasil")
                router.push("/dashboard")
            } else {
                toast.error("Login gagal")
            }
        } catch (err) {
            console.error("Login error", err)
            toast.error("Login gagal")
        }
    }

    return (
        <SignInExperience
            backHref="/"
            backLabel="Beranda"
            formTitle="Masuk ke dashboard"
            formSubtitle="Gunakan akun mitra bisnis yang terdaftar"
        >
            <form className="space-y-5" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email" className={signIn.label}>
                        Email
                    </label>
                    <div className="relative group">
                        <IoMailOutline
                            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600"
                            aria-hidden
                        />
                        <input
                            type="email"
                            id="email"
                            autoComplete="email"
                            required
                            value={form.email}
                            onChange={(e) =>
                                setForm({ ...form, email: e.target.value })
                            }
                            placeholder="nama@perusahaan.com"
                            className={signIn.input}
                        />
                    </div>
                </div>

                <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <label
                            htmlFor="password"
                            className="text-sm font-medium text-slate-600"
                        >
                            Password
                        </label>
                        <Link
                            href="/sign-in/forgot-password"
                            className={signIn.linkMuted}
                        >
                            Lupa password?
                        </Link>
                    </div>
                    <div className="relative group">
                        <IoLockClosedOutline
                            className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600"
                            aria-hidden
                        />
                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            autoComplete="current-password"
                            required
                            value={form.password}
                            onChange={(e) =>
                                setForm({ ...form, password: e.target.value })
                            }
                            placeholder="••••••••"
                            className={`${signIn.input} pr-12`}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-slate-600"
                            aria-label={
                                showPassword
                                    ? "Sembunyikan password"
                                    : "Tampilkan password"
                            }
                        >
                            {showPassword ? (
                                <IoEyeOffOutline className="h-5 w-5" />
                            ) : (
                                <IoEyeOutline className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>

                {error && (
                    <p className="rounded-xl border border-red-100 bg-red-50/90 px-4 py-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={signIn.btnPrimary}
                >
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            Memproses…
                        </>
                    ) : (
                        <>
                            Masuk
                            <IoArrowForward className="h-4 w-4" aria-hidden />
                        </>
                    )}
                </button>
            </form>

            <p className="mt-6 text-center text-xs leading-relaxed text-slate-500">
                Belum punya akun?{" "}
                <span className="font-medium text-slate-600">
                    Hubungi administrator Sucofindo
                </span>{" "}
                untuk registrasi perusahaan.
            </p>
        </SignInExperience>
    )
}

export default CardLogin
