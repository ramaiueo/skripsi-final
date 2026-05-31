import { IoBusiness, IoLink, IoPhonePortrait } from "react-icons/io5";
import type { IconType } from "react-icons";

export type PlatformFeature = {
    id: number;
    title: string;
    icon: IconType;
    accent: string;
    iconBg: string;
    iconColor: string;
    points: { label: string; desc: string }[];
    badge: { text: string; color: string };
};

const features: PlatformFeature[] = [
    {
        id: 1,
        title: "Portal Konsumen",
        icon: IoPhonePortrait,
        accent: "from-cyan-400 to-blue-500",
        iconBg: "bg-gradient-to-br from-cyan-400/20 to-blue-500/30",
        iconColor: "text-cyan-400",
        points: [
            {
                label: "Pelacakan Produk",
                desc: "Pindai QR untuk melihat perjalanan lengkap produk",
            },
            {
                label: "Sertifikasi",
                desc: "Verifikasi BPOM, MUI, dan Kemenperin",
            },
            {
                label: "Informasi Nilai Gizi",
                desc: "Info nutrisi terverifikasi BPOM",
            },
            {
                label: "Sistem Pelaporan",
                desc: "Laporkan masalah langsung ke blockchain",
            },
            {
                label: "Pembaruan Real-time",
                desc: "Status terkini setiap produk",
            },
        ],
        badge: { text: "Ramah Konsumen", color: "bg-emerald-500" },
    },
    {
        id: 2,
        title: "Portal Bisnis",
        icon: IoBusiness,
        accent: "from-amber-400 to-orange-500",
        iconBg: "bg-gradient-to-br from-amber-400/20 to-orange-500/30",
        iconColor: "text-amber-400",
        points: [
            {
                label: "Akses Berbasis Peran",
                desc: "Pabrik, distributor, agen, dan retailer",
            },
            {
                label: "Pemindaian QR",
                desc: "Pindai mudah untuk memperbarui blockchain",
            },
            {
                label: "Analitik Real-time",
                desc: "Dashboard & statistik langsung",
            },
            {
                label: "Pelacakan Kualitas",
                desc: "Suhu, grading, dan monitoring penyimpanan",
            },
            {
                label: "Ikhtisar Rantai Pasokan",
                desc: "Visibilitas jaringan lengkap",
            },
        ],
        badge: { text: "Siap Perusahaan", color: "bg-emerald-500" },
    },
    {
        id: 3,
        title: "Teknologi Blockchain",
        icon: IoLink,
        accent: "from-violet-400 to-purple-500",
        iconBg: "bg-gradient-to-br from-violet-400/20 to-purple-500/30",
        iconColor: "text-violet-400",
        points: [
            {
                label: "Catatan Tak Terhapuskan",
                desc: "Data tidak dapat dimanipulasi",
            },
            {
                label: "Kontrak Pintar",
                desc: "Verifikasi & validasi otomatis",
            },
            {
                label: "Hashing Transaksi",
                desc: "Setiap pembaruan ter-hash permanen",
            },
            {
                label: "Multi-Validator",
                desc: "Konsensus dari peserta jaringan",
            },
            {
                label: "Penarikan Cepat",
                desc: "Pelacakan instan untuk respons krisis",
            },
        ],
        badge: { text: "Tahan Manipulasi", color: "bg-emerald-500" },
    },
];

export default features;
