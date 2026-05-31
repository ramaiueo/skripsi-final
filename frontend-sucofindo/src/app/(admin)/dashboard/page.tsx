"use client"

import { useEffect, useState } from "react"
import SuperAdminDashboard from "./admincomponents/SuperAdminDashboard"
import FactoryDashboard from "./admincomponents/FactoryDashboard"
import DistributorDashboard from "./admincomponents/DistributorDashboard"
import AgentDashboard from "./admincomponents/AgentDashboard"
import RetailDashboard from "./admincomponents/RetailDashboard"
import DashboardSkeleton from "./admincomponents/dashboard/DashboardSkeleton"

type DashboardUser = {
    name?: string
    role: string
    subRole?: string | null
    companyId?: string
}

export default function Dashboard() {
    const [user, setUser] = useState<DashboardUser | null>(null)

    useEffect(() => {
        const userJson = localStorage.getItem("user")
        if (userJson) setUser(JSON.parse(userJson))
    }, [])

    if (!user) return <DashboardSkeleton />

    switch (user.role) {
        case "SUPERADMIN":
            return <SuperAdminDashboard user={user} />
        case "FACTORY":
            return (
                <FactoryDashboard
                    user={user}
                    companyId={user.companyId ?? ""}
                />
            )
        case "DISTRIBUTOR":
            return (
                <DistributorDashboard
                    user={user}
                    companyId={user.companyId ?? ""}
                />
            )
        case "AGENT":
            return (
                <AgentDashboard
                    user={user}
                    companyId={user.companyId ?? ""}
                />
            )
        case "RETAIL":
            return (
                <RetailDashboard
                    user={user}
                    companyId={user.companyId ?? ""}
                />
            )
        default:
            return (
                <p className="text-slate-600">Peran tidak dikenali.</p>
            )
    }
}
