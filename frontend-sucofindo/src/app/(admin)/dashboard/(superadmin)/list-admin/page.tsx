"use client"

import { Suspense } from "react"
import AdminList from "../superadmincomponents/AdminList"

const ManageAdminPage = () => {
    return (
        <Suspense
            fallback={
                <div className="max-w-7xl mx-auto pb-10 animate-pulse space-y-6">
                    <div className="h-32 rounded-2xl bg-slate-200" />
                    <div className="h-16 rounded-2xl bg-slate-200" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-48 rounded-2xl bg-slate-200" />
                        ))}
                    </div>
                </div>
            }
        >
            <AdminList />
        </Suspense>
    )
}

export default ManageAdminPage