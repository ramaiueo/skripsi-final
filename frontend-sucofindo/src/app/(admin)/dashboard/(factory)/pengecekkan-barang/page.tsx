"use client"

import SearchProducts from "../../admincomponents/SearchProducts";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import InvoiceShowsPage from "../../admincomponents/invoiceShows";
import { useInvoice } from "@/app/hooks/useInvoices";
import { useQcChecklist } from "@/app/hooks/useQcChecklist";
import { Invoice } from "@/app/type/types";

const PengecekkanBarang = () => {
    const {fetchInvoices, invoices} = useInvoice();
    const { checklists, fetchAll } = useQcChecklist();
    const [searchQuery, setSearchQuery] = useState("");
    const [companyId, setCompanyId] = useState<string | null>(null);
    const handleSearch = (query: string) => {
        setSearchQuery(query);
    };

    useEffect(() => {
        fetchInvoices();
        fetchAll();
    }, [fetchInvoices, fetchAll]);

    useEffect(() => {
        const userStr = localStorage.getItem("user");
        if (userStr) {
            const loggedInUser = JSON.parse(userStr);
            if (loggedInUser?.companyId) {
                setCompanyId(loggedInUser.companyId);
            }
        }
    }, []);

    const passedInvoiceIds = useMemo(
        () =>
            new Set(
                checklists
                    .filter((c) => c.result === "PASSED")
                    .map((c) => c.invoiceId)
            ),
        [checklists]
    );

    const filteredInvoices = useMemo(() => {
        return invoices.filter((p: Invoice) => {
            const matchCompany = p.companyId === companyId;
            const matchStatus = p.status == "FACTORY_DONE";
            const matchQc = passedInvoiceIds.has(p.id);
            const desc = (p as Invoice & { description?: string }).description ?? "";
            const matchSearch =
                p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                desc.toLowerCase().includes(searchQuery.toLowerCase());

            return matchCompany && matchStatus && matchQc && matchSearch;
        });
    }, [invoices, companyId, searchQuery, passedInvoiceIds]);

    return (
        <div className="w-full space-y-5">
            <div>
                <h2 className="text-xl font-semibold text-slate-900">
                    Pengecekkan Barang
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Verifikasi batch yang sudah lolos QC sebelum dikirim ke
                    distributor. Scan QR di halaman detail untuk melanjutkan.
                </p>
            </div>

            <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-slate-50 px-4 py-3 text-sm text-blue-950">
                Hanya invoice yang sudah <strong>lolos QC Checklist</strong> yang
                ditampilkan di sini. Belum QC?{" "}
                <Link
                    href="/dashboard/qc-checklist"
                    className="font-semibold text-blue-900 underline hover:no-underline"
                >
                    Isi QC Checklist
                </Link>
            </div>

            <SearchProducts
                placeholder="Cari invoice atau deskripsi..."
                onSearch={handleSearch}
            />

            <InvoiceShowsPage
                link="pengecekkan-barang"
                invoice={filteredInvoices}
            />
        </div>
    )
}

export default PengecekkanBarang