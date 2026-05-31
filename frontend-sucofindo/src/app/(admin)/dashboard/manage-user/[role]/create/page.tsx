"use client"

import { useEffect, useState } from "react"
import SuccessModal from "../../../admincomponents/SuccessPopUpModal"
import Link from "next/link"
import { useUser } from "@/app/hooks/useUser"
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5"
import DropdownOneSelect from "../../../(superadmin)/superadmincomponents/DropdownOneSelect"
import { useRouter } from "next/navigation"
import ErrorPopUpModal from "../../../admincomponents/ErrorPopUpModal"
import { mu } from "../../../admincomponents/manageUserStyles"

const subRoles = ["USER", "ADMIN"]

const CreateUser = () => {
    const router = useRouter()
    const { createUser } = useUser()
    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        companyId: "",
        role: "",
        subRole: "",
    })

    useEffect(() => {
        const userStr = localStorage.getItem("user")
        if (userStr) {
            const loggedInUser = JSON.parse(userStr)
            setFormData((prev) => ({
                ...prev,
                companyId: loggedInUser?.companyId || "",
                role: loggedInUser?.role || "",
            }))
        }
    }, [])

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await createUser(formData)
            setSuccessMessage(`User ${res.name} berhasil dibuat`)
            setShowSuccess(true)
            setFormData({
                name: "",
                email: "",
                password: "",
                companyId: formData.companyId,
                role: formData.role,
                subRole: "",
            })
            setTimeout(
                () => router.push(`/dashboard/manage-user/${formData.role}`),
                1200
            )
        } catch {
            setErrorMessage("Tidak berhasil membuat user")
            setShowError(true)
        }
    }

    return (
        <div className={mu.page}>
            <div className={mu.card}>
                <h2 className={`${mu.title} mb-6`}>Tambah User</h2>
                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="name" className={mu.label}>
                            Nama lengkap
                        </label>
                        <input
                            type="text"
                            id="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Contoh: Budi Santoso"
                            className={mu.input}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className={mu.label}>
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="nama@perusahaan.com"
                            className={mu.input}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className={mu.label}>
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Minimal 6 karakter"
                                className={`${mu.input} pr-12`}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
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

                    <div>
                        <label htmlFor="companyId" className={mu.label}>
                            Company ID
                        </label>
                        <input
                            type="text"
                            id="companyId"
                            value={formData.companyId}
                            disabled
                            className={mu.inputDisabled}
                        />
                    </div>

                    <div>
                        <label htmlFor="role" className={mu.label}>
                            Role
                        </label>
                        <input
                            type="text"
                            id="role"
                            value={formData.role}
                            disabled
                            className={mu.inputDisabled}
                        />
                    </div>

                    <div>
                        <DropdownOneSelect
                            label="Sub role"
                            options={subRoles.map((subRole) => ({
                                value: subRole,
                                label: subRole,
                            }))}
                            selected={formData.subRole || null}
                            onChange={(newSubRole) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    subRole: newSubRole || "",
                                }))
                            }
                            placeholder="Pilih sub role"
                        />
                    </div>

                    <div className="flex flex-wrap justify-between gap-3 pt-2">
                        <Link
                            href={`/dashboard/manage-user/${formData.role}`}
                            className={mu.btnSecondary}
                        >
                            Kembali
                        </Link>
                        <button type="submit" className={mu.btnPrimary}>
                            Buat User
                        </button>
                    </div>
                </form>
            </div>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="User berhasil dibuat"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal membuat user"
                message={errorMessage}
            />
        </div>
    )
}

export default CreateUser
