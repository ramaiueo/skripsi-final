"use client"

import { Suspense } from "react"
import CreateAdmin from "../../superadmincomponents/CreateAdmin"

const CreateAdminPage = () => {
    return (
        <Suspense
            fallback={
                <div className="max-w-5xl mx-auto pb-8 animate-pulse space-y-6">
                    <div className="h-32 rounded-2xl bg-slate-200" />
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        <div className="lg:col-span-3 h-72 rounded-2xl bg-slate-200" />
                        <div className="lg:col-span-2 h-72 rounded-2xl bg-slate-200" />
                    </div>
                </div>
            }
        >
            <CreateAdmin />
        </Suspense>
    )
}

export default CreateAdminPage