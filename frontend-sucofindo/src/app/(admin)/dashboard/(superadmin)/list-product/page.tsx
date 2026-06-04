import { Metadata } from "next";
import { Suspense } from "react";
import ProductList from "../superadmincomponents/ProductList"

export const metadata: Metadata = {
    title: "List Product | ChainTrack",
    description: "Product from every Company",
    icons: {
        icon: "/icon.png" 
    },
    openGraph: {
        title: "List Product - ChainTrack",
        description: "Product from every Company",
        url: "https://chaintrack.id/dashboard/list-product",
            images: [
            {
                url: "https://chaintrack.id/assets/icons/sucoffindo.png",
                width: 1200,
                height: 630,
                alt: "ChainTrack QR Scanner",
            },
        ],
    },
    robots: "index,follow",
};


const ManageProductPage = () => {
    return (
        <Suspense
            fallback={
                <div className="max-w-7xl mx-auto p-8 text-center text-slate-500">
                    Memuat daftar produk...
                </div>
            }
        >
            <ProductList />
        </Suspense>
    )
}

export default ManageProductPage