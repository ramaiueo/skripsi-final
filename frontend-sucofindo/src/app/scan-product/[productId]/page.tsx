import CertificationDetails from "../scanproductcomponents/CertificationDetails"
import Header from "../scanproductcomponents/Header"
import ScanPageShell from "../scanproductcomponents/ScanPageShell"

type Props = {
    params: Promise<{ productId: string }>
}

export default async function CertificationProductPage({ params }: Props) {
    const { productId } = await params

    return (
        <ScanPageShell>
            <div className="mb-8 border-b border-slate-200 pb-6">
                <p className="text-sm font-medium uppercase tracking-widest text-blue-900">
                    Verifikasi dokumen
                </p>
                <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
                    Sertifikasi
                </h1>
            </div>
            <Header />
            <CertificationDetails productId={productId} />
        </ScanPageShell>
    )
}
