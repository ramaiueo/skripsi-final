import {
    IoBusiness,
    IoCar,
    IoCube,
    IoPeople,
    IoStorefront,
} from "react-icons/io5"
import type { IconType } from "react-icons"

export type ChainStep = {
    id: number
    title: string
    desc: string
    icon: IconType
    accent: string
    iconBg: string
    iconColor: string
}

const steps: ChainStep[] = [
    {
        id: 1,
        title: "Pabrik",
        desc: "Pindai QR → Perbarui produksi selesai → Input ke blockchain",
        icon: IoBusiness,
        accent: "from-amber-400 to-orange-500",
        iconBg: "bg-gradient-to-br from-amber-400/20 to-orange-500/30",
        iconColor: "text-amber-400",
    },
    {
        id: 2,
        title: "Distributor",
        desc: "Pindai QR yang sama → Status pengiriman → Pelacakan suhu",
        icon: IoCar,
        accent: "from-cyan-400 to-blue-500",
        iconBg: "bg-gradient-to-br from-cyan-400/20 to-blue-500/30",
        iconColor: "text-cyan-400",
    },
    {
        id: 3,
        title: "Agen",
        desc: "Pindai QR yang sama → Pemeriksaan kualitas & grading → Monitoring gudang",
        icon: IoCube,
        accent: "from-violet-400 to-purple-500",
        iconBg: "bg-gradient-to-br from-violet-400/20 to-purple-500/30",
        iconColor: "text-violet-400",
    },
    {
        id: 4,
        title: "Retailer",
        desc: "Pindai QR yang sama → Siap dijual → Harga & masa simpan",
        icon: IoStorefront,
        accent: "from-emerald-400 to-teal-500",
        iconBg: "bg-gradient-to-br from-emerald-400/20 to-teal-500/30",
        iconColor: "text-emerald-400",
    },
    {
        id: 5,
        title: "Konsumen",
        desc: "Pindai QR yang sama → Lihat perjalanan lengkap → Laporkan masalah",
        icon: IoPeople,
        accent: "from-rose-400 to-pink-500",
        iconBg: "bg-gradient-to-br from-rose-400/20 to-pink-500/30",
        iconColor: "text-rose-400",
    },
]

export default steps
