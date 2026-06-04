'use client'

import Link from "next/link";
import { useParams } from "next/navigation";
import { IoArrowBack } from "react-icons/io5";
import DetailedInvoices from "../../../admincomponents/DetailedInvoices"

export default function InvoiceDetailPage() {
    const { id } = useParams<{ id: string }>();

    if (!id) {
        return (
            <div className="w-full max-w-5xl mx-auto space-y-4 animate-pulse">
                <div className="h-5 w-48 rounded-lg bg-slate-200" />
                <div className="h-[32rem] rounded-2xl bg-slate-200" />
            </div>
        );
    }

    return (
        <div className="w-full max-w-5xl mx-auto space-y-5">
            <Link
                href="/dashboard/pengecekkan-barang"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-900 transition-colors"
            >
                <IoArrowBack className="h-4 w-4" />
                Kembali ke Pengecekkan Barang
            </Link>
            <div>
                <h1 className="text-xl font-bold text-slate-900">
                    Pengecekkan Barang
                </h1>
                <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                    Scan QR invoice atau label produk untuk verifikasi batch sebelum
                    dikirim ke distributor.
                </p>
            </div>
            <DetailedInvoices
                invoiceId={id}
                showButton={true}
                statusUpdate="WAITING_DISTRIBUTOR"
            />
        </div>
    );
}