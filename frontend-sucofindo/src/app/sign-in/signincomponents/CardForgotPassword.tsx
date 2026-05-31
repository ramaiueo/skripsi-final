"use client"

import { useState } from "react"
import { IoMailOutline, IoPaperPlaneOutline } from "react-icons/io5"
import SignInExperience from "./SignInExperience"
import { signIn } from "./signInStyles"

const CardForgotPassword = () => {
    const [email, setEmail] = useState("")

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        alert("Fitur OTP belum diaktifkan — hubungi administrator.")
    }

    return (
        <SignInExperience
            backHref="/sign-in"
            backLabel="Kembali ke masuk"
            formTitle="Reset password"
            formSubtitle="Kami akan mengirim OTP ke email terdaftar"
            showBrand={false}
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
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="nama@perusahaan.com"
                            className={signIn.input}
                        />
                    </div>
                </div>

                <button type="submit" className={signIn.btnPrimary}>
                    <IoPaperPlaneOutline className="h-4 w-4" aria-hidden />
                    Kirim OTP
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
                Ingat password?{" "}
                <a href="/sign-in" className={signIn.link}>
                    Masuk kembali
                </a>
            </p>
        </SignInExperience>
    )
}

export default CardForgotPassword
