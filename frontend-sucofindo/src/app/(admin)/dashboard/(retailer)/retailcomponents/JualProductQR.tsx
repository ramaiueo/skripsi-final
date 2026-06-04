"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    IoArrowBack,
    IoBagOutline,
    IoCashOutline,
    IoQrCodeOutline,
    IoScanOutline,
    IoTrashOutline,
    IoWalletOutline,
} from "react-icons/io5";
import ScanProductAdmin from "../../admincomponents/ScanProductAdmin";
import ScanInvoiceModal from "../../admincomponents/ScanInvoiceModal";
import SuccessModal from "../../admincomponents/SuccessPopUpModal";
import { useLabels } from "@/app/hooks/useLabels";
import { useProduct } from "@/app/hooks/useProduct";
import ErrorPopUpModal from "../../admincomponents/ErrorPopUpModal";
import { getImageUrl } from "@/app/lib/path";

type SelectedProduct = {
    code: string;
    name: string;
    qty: number;
    price: number;
    imageSrc: string;
};

const PAYMENT_OPTIONS = [
    { value: "CASH", label: "Tunai", icon: IoCashOutline },
    { value: "QRIS", label: "QRIS", icon: IoQrCodeOutline },
    { value: "TRANSFER", label: "Transfer", icon: IoWalletOutline },
] as const;

function formatCurrency(value: number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);
}

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 shadow-sm placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

const JualProductQR = () => {
    const { fetchLabelsPenjualan, penjualan, bulkBuy } = useLabels();
    const { fetchProductById } = useProduct();
    const [cart, setCart] = useState<SelectedProduct[]>([]);
    const [openScanner, setOpenScanner] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const [showOptionalFields, setShowOptionalFields] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingPenjualan, setLoadingPenjualan] = useState(true);

    useEffect(() => {
        const load = async () => {
            await fetchLabelsPenjualan();
            setLoadingPenjualan(false);
        };
        load();
    }, [fetchLabelsPenjualan]);

    const handleProductScan = async (qr: string) => {
        const cleanQr = qr.trim();

        if (loadingPenjualan) {
            setErrorMessage("Data label belum siap, tunggu sebentar.");
            setShowError(true);
            return;
        }

        const label = penjualan.find((l) => l.id === cleanQr);

        if (!label) {
            setErrorMessage(
                "Label tidak ditemukan atau belum siap dijual. Pastikan barang sudah tiba di retail."
            );
            setShowError(true);
            return;
        }

        const productData = await fetchProductById(label.productId);

        if (!productData) {
            setErrorMessage("Produk terkait label ini tidak ditemukan.");
            setShowError(true);
            return;
        }

        const imageMeta = productData.image?.[productData.image.length - 1];
        const imageSrc = imageMeta?.path
            ? getImageUrl(imageMeta.path)
            : "/placeholder.png";

        setCart((prev) => {
            const existing = prev.find((p) => p.code === label.id);
            if (existing) {
                return prev.map((p) =>
                    p.code === label.id ? { ...p, qty: p.qty + 1 } : p
                );
            }
            return [
                ...prev,
                {
                    code: label.id,
                    name: productData.name,
                    price: Number(productData.price) || 0,
                    qty: 1,
                    imageSrc,
                },
            ];
        });

        setOpenScanner(false);
    };

    const handleRemove = (code: string) => {
        setCart((prev) => prev.filter((p) => p.code !== code));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            setErrorMessage("Keranjang masih kosong. Scan minimal satu produk.");
            setShowError(true);
            return;
        }

        try {
            setLoading(true);
            const labelIds = cart.map((item) => item.code);
            const totalAmount = cart.reduce(
                (acc, p) => acc + p.qty * p.price,
                0
            );
            const defaultTitle = `Penjualan ${new Date().toLocaleString("id-ID")}`;
            const defaultDescription = `Pembelian ${cart.length} unit · ${formatCurrency(totalAmount)}`;

            const payload = {
                title: title.trim() || defaultTitle,
                description: description.trim() || defaultDescription,
                paymentMethod,
                labelIds,
                status: "PURCHASED_BY_CUSTOMER",
            };

            await bulkBuy(payload);
            setSuccessMessage(
                `Checkout berhasil! Total ${formatCurrency(totalAmount)}`
            );
            setShowSuccess(true);
            setCart([]);
            setTitle("");
            setDescription("");
            fetchLabelsPenjualan();
        } catch {
            setErrorMessage("Checkout gagal. Coba lagi atau hubungi admin.");
            setShowError(true);
        } finally {
            setLoading(false);
        }
    };

    const totalHarga = cart.reduce((acc, p) => acc + p.qty * p.price, 0);
    const totalUnits = cart.reduce((acc, p) => acc + p.qty, 0);

    return (
        <div className="space-y-6">
            <Link
                href="/dashboard/penjualan-customer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-900"
            >
                <IoArrowBack className="h-4 w-4" aria-hidden />
                Kembali ke Penjualan Customer
            </Link>

            <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 text-white shadow-lg">
                <div className="p-6 sm:p-8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                        Transaksi baru
                    </p>
                    <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                        Buat Penjualan
                    </h1>
                    <p className="mt-2 max-w-xl text-sm text-blue-100">
                        Scan QR label pada barang yang sudah tiba di toko.
                        Setiap scan menambahkan satu unit ke keranjang.
                    </p>
                </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
                <div className="space-y-4 lg:col-span-3">
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Tambah barang
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Gunakan kamera atau kode manual pada label
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpenScanner(true)}
                                disabled={loading || loadingPenjualan}
                                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <IoScanOutline className="h-5 w-5" aria-hidden />
                                {loadingPenjualan
                                    ? "Menyiapkan label..."
                                    : "Scan Produk"}
                            </button>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-2">
                                <IoBagOutline
                                    className="h-5 w-5 text-blue-900"
                                    aria-hidden
                                />
                                <h2 className="font-semibold text-slate-900">
                                    Keranjang
                                </h2>
                                {cart.length > 0 && (
                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-900">
                                        {totalUnits} unit
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="p-5 sm:p-6">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/80 py-12 text-center">
                                    <IoScanOutline
                                        className="h-10 w-10 text-slate-300"
                                        aria-hidden
                                    />
                                    <p className="mt-3 font-medium text-slate-700">
                                        Keranjang masih kosong
                                    </p>
                                    <p className="mt-1 max-w-xs text-sm text-slate-500">
                                        Tekan Scan Produk untuk menambahkan
                                        barang yang akan dijual ke customer.
                                    </p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {cart.map((item, index) => (
                                        <li
                                            key={item.code}
                                            className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:gap-4 sm:p-4"
                                        >
                                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white sm:h-20 sm:w-20">
                                                <Image
                                                    src={item.imageSrc}
                                                    alt={item.name}
                                                    fill
                                                    unoptimized
                                                    className="object-cover"
                                                    sizes="80px"
                                                />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-slate-900">
                                                    {item.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Item #{index + 1}
                                                    {item.qty > 1
                                                        ? ` · ${item.qty} unit`
                                                        : ""}
                                                </p>
                                                <p className="mt-1 text-sm text-slate-600">
                                                    {formatCurrency(item.price)}
                                                    {item.qty > 1 &&
                                                        ` × ${item.qty}`}
                                                </p>
                                                <p className="mt-0.5 text-sm font-semibold text-blue-900">
                                                    {formatCurrency(
                                                        item.price * item.qty
                                                    )}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemove(item.code)
                                                }
                                                disabled={loading}
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                aria-label={`Hapus ${item.name}`}
                                            >
                                                <IoTrashOutline
                                                    className="h-4 w-4"
                                                    aria-hidden
                                                />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                </div>

                <aside className="lg:col-span-2">
                    <div className="sticky top-4 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                        <h2 className="text-base font-semibold text-slate-900">
                            Ringkasan pembayaran
                        </h2>

                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <dt>Jumlah item</dt>
                                <dd className="font-medium text-slate-900">
                                    {totalUnits} unit
                                </dd>
                            </div>
                            <div className="flex justify-between border-t border-slate-100 pt-2">
                                <dt className="font-medium text-slate-700">
                                    Total
                                </dt>
                                <dd className="text-xl font-bold text-blue-900">
                                    {formatCurrency(totalHarga)}
                                </dd>
                            </div>
                        </dl>

                        <div>
                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                Metode pembayaran
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                                {PAYMENT_OPTIONS.map((opt) => {
                                    const Icon = opt.icon;
                                    const active =
                                        paymentMethod === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() =>
                                                setPaymentMethod(opt.value)
                                            }
                                            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
                                                active
                                                    ? "border-blue-600 bg-blue-50 text-blue-900"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                                            }`}
                                        >
                                            <Icon
                                                className="h-4 w-4"
                                                aria-hidden
                                            />
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setShowOptionalFields((v) => !v)
                            }
                            className="text-xs font-medium text-blue-900 hover:underline"
                        >
                            {showOptionalFields
                                ? "Sembunyikan catatan transaksi"
                                : "+ Catatan transaksi (opsional)"}
                        </button>

                        {showOptionalFields && (
                            <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                                <div>
                                    <label
                                        htmlFor="sale-title"
                                        className="mb-1 block text-xs font-medium text-slate-600"
                                    >
                                        Judul transaksi
                                    </label>
                                    <input
                                        id="sale-title"
                                        value={title}
                                        onChange={(e) =>
                                            setTitle(e.target.value)
                                        }
                                        placeholder="Contoh: Penjualan pagi"
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="sale-desc"
                                        className="mb-1 block text-xs font-medium text-slate-600"
                                    >
                                        Catatan
                                    </label>
                                    <textarea
                                        id="sale-desc"
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        rows={2}
                                        placeholder="Catatan opsional..."
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleCheckout}
                            disabled={
                                loading ||
                                cart.length === 0 ||
                                loadingPenjualan
                            }
                            className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading
                                ? "Memproses..."
                                : `Checkout · ${formatCurrency(totalHarga)}`}
                        </button>
                    </div>
                </aside>
            </div>

            <ScanInvoiceModal
                isOpen={openScanner}
                onClose={() => setOpenScanner(false)}
            >
                <ScanProductAdmin onProductCode={handleProductScan} />
            </ScanInvoiceModal>

            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                title="Checkout berhasil"
                message={successMessage}
            />
            <ErrorPopUpModal
                isOpen={showError}
                onClose={() => setShowError(false)}
                title="Transaksi gagal"
                message={errorMessage}
            />
        </div>
    );
};

export default JualProductQR;
