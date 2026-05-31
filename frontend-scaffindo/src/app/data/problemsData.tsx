import { aboutProblemImages } from "./aboutImages"

const dummyProblems = aboutProblemImages.map((img, index) => ({
    id: index + 1,
    name: [
        "Kasus Walmart",
        "Rantai Pasokan Tidak Transparan",
        "Penarikan Produk Lambat",
        "Kurangnya Kepercayaan Konsumen",
        "Pelacakan Manual",
    ][index],
    description: [
        "Kontaminasi buah beracun sulit dilacak sumbernya",
        "Tidak ada visibilitas ujung ke ujung",
        "Butuh berminggu-minggu untuk mengidentifikasi sumber",
        "Konsumen tidak yakin dengan asal-usul produk",
        "Berbasis kertas, mudah hilang atau dimanipulasi",
    ][index],
    image: img.src,
    imageAlt: img.alt,
}))

export default dummyProblems
