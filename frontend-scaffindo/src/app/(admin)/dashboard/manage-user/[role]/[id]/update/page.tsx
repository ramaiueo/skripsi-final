"use client"

import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import Link from "next/link"
import SuccessModal from "@/app/(admin)/dashboard/admincomponents/SuccessPopUpModal"
import { useUser } from "@/app/hooks/useUser"
import { useRouter } from "next/navigation"
import ErrorPopUpModal from "@/app/(admin)/dashboard/admincomponents/ErrorPopUpModal"
import { mu } from "@/app/(admin)/dashboard/admincomponents/manageUserStyles"

const UpdateUser = () => {
    const { id } = useParams<{ id: string }>()
    const { user, fetchUserById, updateUser } = useUser()
    const [showSuccess, setShowSuccess] = useState(false)
    const [successMessage, setSuccessMessage] = useState("")
    const [showError, setShowError] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const router = useRouter()
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        role: "",
        subRole: "",
    })

    useEffect(() => {
        if (id) fetchUserById(id)
    }, [id, fetchUserById])

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name,
                email: user.email,
                role: user.role,
                subRole: user.subRole,
            })
        }
    }, [user])

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (!id) return
            await updateUser(id, formData)
            setSuccessMessage("User berhasil diperbarui")
            setShowSuccess(true)
            setTimeout(() => {
                router.push(`/dashboard/manage-user/${formData.role}`)
            }, 2000)
        } catch {
            setErrorMessage("Tidak berhasil memperbarui user")
            setShowError(true)
        }
    }

    return (
        <div className={mu.page}>
            <div className={mu.card}>
                <h2 className={`${mu.title} mb-6`}>Edit User</h2>
                <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="name" className={mu.label}>
                            Nama
                        </label>
                        <input
                            type="text"
                            id="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Nama lengkap"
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
                        <label htmlFor="subRole" className={mu.label}>
                            Sub role
                        </label>
                        <input
                            type="text"
                            id="subRole"
                            value={formData.subRole}
                            disabled
                            className={mu.inputDisabled}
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
                            Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="User berhasil diperbarui"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Gagal memperbarui user"
                message={errorMessage}
            />
        </div>
    )
}

export default UpdateUser
