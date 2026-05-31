/** Gambar halaman About */

export type AboutImageVariant = "photo" | "illustration" | "diagram"

const u = (id: string) =>
    `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`

const local = (filename: string) =>
    `/assets/images/about/${encodeURIComponent(filename)}`

export type AboutProblemImage = {
    src: string
    alt: string
}

export const aboutHeroImage = {
    src: u("photo-1542838132-92c53300491e"),
    alt: "Sayuran segar di pasar — contoh produk pangan yang perlu dilacak",
    caption: "Produk pangan segar · Rantai distribusi",
}

export const aboutSolutionImage = {
    src: local("supply chain.jpeg"),
    alt: "Ketertelusuran ujung ke ujung — dari pabrik hingga konsumen via kode QR",
    variant: "diagram" as const,
}

export const aboutProblemImages: AboutProblemImage[] = [
    {
        src: local("g4.jpg"),
        alt: "Rak buah segar di supermarket — produk pangan rentan kontaminasi",
    },
    {
        src: u("photo-1586528116311-ad8dd3c8310d"),
        alt: "Gudang logistik dengan kotak barang — rantai pasokan",
    },
    {
        src: u("photo-1607623814075-e51df1bdc82f"),
        alt: "Pemeriksaan kualitas produk pangan di fasilitas pengolahan",
    },
    {
        src: local("not trust.jpg"),
        alt: "Ilustrasi penurunan kepercayaan konsumen terhadap produk",
    },
    {
        src: u("photo-1450101499163-c8848c66ca85"),
        alt: "Dokumen dan formulir — pelacakan manual berbasis kertas",
    },
]
