import Link from "next/link"
import {
    IoAddCircleOutline,
    IoQrCodeOutline,
    IoReceiptOutline,
} from "react-icons/io5"
import HistoryPenjualan from "../retailcomponents/HistoryPenjualan"

const PenjualanCustomerPage = () => {
    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">
            <section className="overflow-hidden rounded-2xl border border-blue-800/20 bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white shadow-lg">
                <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 text-blue-200">
                            <IoReceiptOutline className="h-5 w-5" aria-hidden />
                            <span className="text-xs font-semibold uppercase tracking-wider">
                                Penjualan retail
                            </span>
                        </div>
                        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                            Penjualan Customer
                        </h1>
                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-blue-100">
                            Catat transaksi penjualan dengan memindai QR label
                            barang yang sudah tiba di toko. Riwayat transaksi
                            tercatat otomatis di bawah.
                        </p>
                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-blue-200/90">
                            <IoQrCodeOutline className="h-4 w-4" aria-hidden />
                            Satu scan = satu unit barang
                        </p>
                    </div>
                    <Link
                        href="/dashboard/penjualan-customer/create-new-penjualan"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-blue-950 shadow-md transition hover:bg-amber-300 active:scale-[0.98]"
                    >
                        <IoAddCircleOutline className="h-5 w-5" aria-hidden />
                        Penjualan Baru
                    </Link>
                </div>
            </section>

            <HistoryPenjualan />
        </div>
    )
}

export default PenjualanCustomerPage
