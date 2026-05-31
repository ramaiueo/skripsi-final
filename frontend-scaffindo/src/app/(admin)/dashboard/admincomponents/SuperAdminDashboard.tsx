"use client"

import { useEffect, useState } from "react"
import { useCompany } from "@/app/hooks/useCompany"
import { useUser } from "@/app/hooks/useUser"
import { useCertificate } from "@/app/hooks/useCertificate"
import { useProduct } from "@/app/hooks/useProduct"
import DropdownOneSelect from "../(superadmin)/superadmincomponents/DropdownOneSelect"
import {
    IoBusinessOutline,
    IoPeopleOutline,
    IoCubeOutline,
    IoRibbonOutline,
} from "react-icons/io5"
import DashboardShell from "./dashboard/DashboardShell"
import { DashboardStatCard } from "./dashboard/DashboardStatCard"
import DashboardCharts from "./dashboard/DashboardCharts"
import DashboardQuickLinks from "./dashboard/DashboardQuickLinks"
import DashboardSkeleton from "./dashboard/DashboardSkeleton"

type Props = {
    user: { name?: string; role: string; subRole?: string | null }
}

function SuperAdminDashboard({ user }: Props) {
    const [stats, setStats] = useState({
        companies: 0,
        users: 0,
        products: 0,
        certificates: 0,
    })
    const { fetchCompanies, companies } = useCompany()
    const { fetchProducts, products } = useProduct()
    const { fetchUsersAdmin, users } = useUser()
    const { fetchCertificates, certificates } = useCertificate()
    const [selectedCompanyId, setSelectedCompanyId] = useState<string>("ALL")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([
            fetchCompanies(),
            fetchUsersAdmin(),
            fetchCertificates(),
            fetchProducts(),
        ]).finally(() => setLoading(false))
    }, [fetchCompanies, fetchUsersAdmin, fetchCertificates, fetchProducts])

    useEffect(() => {
        setStats({
            companies: companies.length,
            users: users.length,
            products: products.length,
            certificates: certificates.length,
        })
    }, [companies, users, products, certificates])

    const factoryCompanies = companies.filter((c) => c.companyType === "FACTORY")
    const productCountPerCompany = factoryCompanies.map((c) => ({
        name: c.name.length > 14 ? `${c.name.slice(0, 14)}…` : c.name,
        value: products.filter((p) => p.companyId === c.id).length,
    }))
    const selectedFactory = factoryCompanies.find(
        (c) => c.id === selectedCompanyId
    )
    const filteredChartData =
        selectedCompanyId === "ALL"
            ? productCountPerCompany
            : selectedFactory
              ? [
                    {
                        name: selectedFactory.name,
                        value: products.filter(
                            (p) => p.companyId === selectedFactory.id
                        ).length,
                    },
                ]
              : []

    if (loading) return <DashboardSkeleton />

    return (
        <DashboardShell
            userName={user.name}
            role={user.role}
            subRole={user.subRole}
            title="Dashboard Super Admin"
            subtitle="Kelola perusahaan, produk, sertifikasi, dan administrator sistem ChainTrack"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <DashboardStatCard
                    title="Total Perusahaan"
                    value={stats.companies}
                    icon={IoBusinessOutline}
                    variant="blue"
                />
                <DashboardStatCard
                    title="Total Pengguna"
                    value={stats.users}
                    icon={IoPeopleOutline}
                    variant="cyan"
                />
                <DashboardStatCard
                    title="Total Produk"
                    value={stats.products}
                    icon={IoCubeOutline}
                    variant="violet"
                />
                <DashboardStatCard
                    title="Total Sertifikat"
                    value={stats.certificates}
                    icon={IoRibbonOutline}
                    variant="emerald"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <DashboardCharts
                    title="Ringkasan sistem"
                    data={[
                        { name: "Perusahaan", value: stats.companies },
                        { name: "Pengguna", value: stats.users },
                        { name: "Produk", value: stats.products },
                        { name: "Sertifikat", value: stats.certificates },
                    ]}
                />
                <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                        <DropdownOneSelect
                            label="Filter per pabrik"
                            options={[
                                { value: "ALL", label: "Semua pabrik" },
                                ...factoryCompanies.map((c) => ({
                                    value: c.id,
                                    label: c.name,
                                })),
                            ]}
                            selected={selectedCompanyId}
                            onChange={(val) => setSelectedCompanyId(val ?? "ALL")}
                        />
                    </div>
                    <DashboardCharts
                        title="Produk per pabrik"
                        data={filteredChartData}
                    />
                </div>
            </div>

            <DashboardQuickLinks user={user} />
        </DashboardShell>
    )
}

export default SuperAdminDashboard
