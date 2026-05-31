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
            <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                    Verifikasi dokumen
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    Sertifikasi
                </h1>
            </div>
            <Header />
            <CertificationDetails productId={productId} />
        </ScanPageShell>
    )
}
