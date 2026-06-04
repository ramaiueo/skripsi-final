"use client";

import { useEffect, useState } from "react";
import ReturnReportForm from "../admincomponents/ReturnReportForm";
import ReturnProcessList from "../admincomponents/ReturnProcessList";
import type { ReturnProcessRole } from "@/app/lib/returnFlowConfig";

type UserRole =
    | "RETAIL"
    | "AGENT"
    | "DISTRIBUTOR"
    | "FACTORY"
    | "SUPERADMIN"
    | string;

const PROCESS_CONFIG: Record<
    string,
    {
        title: string;
        subtitle: string;
        processRole?: ReturnProcessRole;
    }
> = {
    AGENT: {
        title: "Return — Review Agent",
        subtitle:
            "Review request dari retail. Scan QR label untuk setujui atau tolak.",
        processRole: "AGENT",
    },
    DISTRIBUTOR: {
        title: "Return — Konfirmasi Distributor",
        subtitle:
            "Konfirmasi penerimaan barang return. Scan QR label sebelum approve/reject.",
        processRole: "DISTRIBUTOR",
    },
    FACTORY: {
        title: "Return — Final Pabrik",
        subtitle:
            "Persetujuan akhir + terbitkan label pengganti (replace). Scan QR label wajib.",
        processRole: "FACTORY",
    },
    SUPERADMIN: {
        title: "Monitoring Return",
        subtitle: "Lihat seluruh alur return di sistem (read-only)",
    },
};

export default function ReturnPage() {
    const [role, setRole] = useState<UserRole | null>(null);

    useEffect(() => {
        const userJson = localStorage.getItem("user");
        if (userJson) {
            try {
                const user = JSON.parse(userJson);
                setRole(user.role);
            } catch {
                setRole(null);
            }
        }
    }, []);

    if (!role) {
        return (
            <div className="w-full p-4 text-center text-slate-500">
                Memuat...
            </div>
        );
    }

    if (role === "RETAIL") {
        return (
            <div className="w-full p-2 sm:p-4">
                <ReturnReportForm />
            </div>
        );
    }

    const config = PROCESS_CONFIG[role] ?? {
        title: "Daftar Return",
        subtitle: "Kelola return masuk",
    };

    return (
        <div className="w-full p-2 sm:p-4">
            <ReturnProcessList
                title={config.title}
                subtitle={config.subtitle}
                canProcess={role !== "SUPERADMIN"}
                processRole={config.processRole}
            />
        </div>
    );
}
