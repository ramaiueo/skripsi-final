"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { IoArrowBack, IoGitNetwork } from "react-icons/io5";
import { useCompany } from "@/app/hooks/useCompany";
import SupplyChainPartnersPanel from "../../../superadmincomponents/SupplyChainPartnersPanel";

export default function CompanyChainPage() {
    const { id } = useParams<{ id: string }>();
    const { company, fetchCompanyById, loading } = useCompany();

    useEffect(() => {
        if (id) fetchCompanyById(id);
    }, [id, fetchCompanyById]);

    if (!id) return <div className="p-8 text-slate-500">Loading...</div>;

    return (
        <div className="max-w-3xl mx-auto pb-10">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-cyan-950 px-6 py-8 mb-8 shadow-xl">
                <div className="relative">
                    <Link
                        href="/dashboard/list-company"
                        className="inline-flex items-center gap-1.5 text-sm text-cyan-200/90 hover:text-white transition-colors mb-3"
                    >
                        <IoArrowBack className="h-4 w-4" />
                        Kembali ke daftar company
                    </Link>
                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15">
                            <IoGitNetwork className="h-8 w-8 text-cyan-300" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                Atur Rantai Mitra
                            </h1>
                            <p className="text-cyan-200/80 mt-1.5 text-sm sm:text-base">
                                {loading && !company
                                    ? "Memuat…"
                                    : company?.name
                                      ? `Konfigurasi supply chain untuk ${company.name}`
                                      : "Konfigurasi mitra downstream & upstream"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
                <Link
                    href={`/dashboard/list-company/${id}/update`}
                    className="text-sm font-semibold text-blue-900 hover:underline"
                >
                    Edit nama & info company
                </Link>
            </div>

            <SupplyChainPartnersPanel
                companyId={id}
                companyName={company?.name}
                companyType={company?.companyType}
            />
        </div>
    );
}
