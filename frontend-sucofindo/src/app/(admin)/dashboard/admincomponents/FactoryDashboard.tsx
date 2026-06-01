"use client"

import { useEffect, useState } from "react"
import { useInvoice } from "@/app/hooks/useInvoices"
import { Invoice } from "@/app/type/types"
import { IoDocumentTextOutline, IoAlertCircleOutline } from "react-icons/io5"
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

function FactoryDashboard({ user, companyId }: Props) {
    const [stats, setStats] = useState({
        invoices: 0,
        invoiceNotChecked: 0,
    })
    const { fetchInvoices, invoices } = useInvoice()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchInvoices()
    }, [fetchInvoices])

    useEffect(() => {
        if (!companyId) return
        const filtered = invoices.filter((p: Invoice) => p.companyId === companyId)
        const notChecked = filtered.filter(
            (p: Invoice) => p.status === "FACTORY_DONE"
        )
        setStats({
            invoices: filtered.length,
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
            title="Dashboard Pabrik"
            subtitle="QC checklist, label QR, pengecekkan, dan pengiriman ke distributor"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DashboardStatCard
                    title="Total Invoice"
                    value={stats.invoices}
                    icon={IoDocumentTextOutline}
                    variant="blue"
                    hint="Invoice terkait pabrik"
                />
                <DashboardStatCard
                    title="Belum Dicek"
                    value={stats.invoiceNotChecked}
                    icon={IoAlertCircleOutline}
                    variant="amber"
                    hint="Status FACTORY_DONE"
                />
            </div>

            <DashboardStockSummary companyId={companyId} />

            <DashboardCharts
                title="Ringkasan operasional"
                data={[
                    { name: "Invoice", value: stats.invoices },
                    { name: "Belum dicek", value: stats.invoiceNotChecked },
                ]}
            />

            <DashboardQuickLinks user={user} />
        </DashboardShell>
    )
}

export default FactoryDashboard
