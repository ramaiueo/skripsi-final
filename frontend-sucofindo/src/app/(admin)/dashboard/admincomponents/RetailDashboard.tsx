"use client"

import { useEffect, useState } from "react"
import { useInvoice } from "@/app/hooks/useInvoices"
import { Invoice } from "@/app/type/types"
import {
    IoNotificationsOutline,
    IoAlertCircleOutline,
    IoCheckmarkCircleOutline,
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

function RetailDashboard({ user, companyId }: Props) {
    const [stats, setStats] = useState({
        invoicesIn: 0,
        invoiceNotChecked: 0,
        invoiceChecked: 0,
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
            (p: Invoice) => p.status === "WAITING_RETAIL"
        )
        const notChecked = byCompany.filter(
            (p: Invoice) => p.status === "RETAIL_ACCEPTED"
        )
        const checked = byCompany.filter(
            (p: Invoice) => p.status === "ARRIVED_AT_RETAIL"
        )
        setStats({
            invoicesIn: invoiceIn.length,
            invoiceNotChecked: notChecked.length,
            invoiceChecked: checked.length,
        })
        setLoading(false)
    }, [invoices, companyId])

    if (loading) return <DashboardSkeleton />

    return (
        <DashboardShell
            userName={user.name}
            role={user.role}
            subRole={user.subRole}
            title="Dashboard Retail"
            subtitle="Stok toko, invoice, dan penjualan ke konsumen"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <DashboardStatCard
                    title="Permintaan Masuk"
                    value={stats.invoicesIn}
                    icon={IoNotificationsOutline}
                    variant="blue"
                />
                <DashboardStatCard
                    title="Belum Dicek"
                    value={stats.invoiceNotChecked}
                    icon={IoAlertCircleOutline}
                    variant="amber"
                />
                <DashboardStatCard
                    title="Sudah Tiba"
                    value={stats.invoiceChecked}
                    icon={IoCheckmarkCircleOutline}
                    variant="emerald"
                />
            </div>

            <DashboardStockSummary companyId={companyId} />

            <DashboardCharts
                data={[
                    { name: "Permintaan", value: stats.invoicesIn },
                    { name: "Belum dicek", value: stats.invoiceNotChecked },
                    { name: "Sudah tiba", value: stats.invoiceChecked },
                ]}
            />

            <DashboardQuickLinks user={user} />
        </DashboardShell>
    )
}

export default RetailDashboard
