"use client"

import { useEffect, useState } from "react"
import { useInvoice } from "@/app/hooks/useInvoices"
import { Invoice } from "@/app/type/types"
import {
    IoNotificationsOutline,
    IoAlertCircleOutline,
} from "react-icons/io5"
import DashboardShell from "./dashboard/DashboardShell"
import { DashboardStatCard } from "./dashboard/DashboardStatCard"
import DashboardCharts from "./dashboard/DashboardCharts"
import DashboardQuickLinks from "./dashboard/DashboardQuickLinks"
import DashboardSkeleton from "./dashboard/DashboardSkeleton"
import DashboardStockSummary from "./stock/DashboardStockSummary"

type Props = {
    user: { name?: string; role: string; subRole?: string | null }
    companyId: string
}

function DistributorDashboard({ user, companyId }: Props) {
    const [stats, setStats] = useState({
        invoicesIn: 0,
        invoiceNotChecked: 0,
    })
    const { fetchInvoices, invoices } = useInvoice()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchInvoices()
    }, [fetchInvoices])

    useEffect(() => {
        if (!companyId) return
        const byCompany = invoices.filter((p: Invoice) => p.companyId === companyId)
        const byNext = invoices.filter((p: Invoice) => p.nextCompanyId === companyId)
        const invoiceIn = byNext.filter(
            (p: Invoice) => p.status === "WAITING_DISTRIBUTOR"
        )
        const notChecked = byCompany.filter(
            (p: Invoice) => p.status === "DISTRIBUTOR_ACCEPTED"
        )
        setStats({
            invoicesIn: invoiceIn.length,
            invoiceNotChecked: notChecked.length,
        })
        setLoading(false)
    }, [invoices, companyId])

    if (loading) return <DashboardSkeleton />

    return (
        <DashboardShell
            userName={user.name}
            role={user.role}
            subRole={user.subRole}
            title="Dashboard Distributor"
            subtitle="Permintaan dari agent, pengecekkan barang, dan pengiriman"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DashboardStatCard
                    title="Permintaan Masuk"
                    value={stats.invoicesIn}
                    icon={IoNotificationsOutline}
                    variant="blue"
                    hint="Menunggu distributor"
                />
                <DashboardStatCard
                    title="Belum Dicek"
                    value={stats.invoiceNotChecked}
                    icon={IoAlertCircleOutline}
                    variant="amber"
                />
            </div>

            <DashboardStockSummary companyId={companyId} />

            <DashboardCharts
                data={[
                    { name: "Permintaan", value: stats.invoicesIn },
                    { name: "Belum dicek", value: stats.invoiceNotChecked },
                ]}
            />

            <DashboardQuickLinks user={user} />
        </DashboardShell>
    )
}

export default DistributorDashboard
