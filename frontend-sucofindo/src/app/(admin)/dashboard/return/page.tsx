"use client";

import { useEffect, useState } from "react";
import ReturnReportForm from "../admincomponents/ReturnReportForm";
import ReturnProcessList from "../admincomponents/ReturnProcessList";

type UserRole = "RETAIL" | "AGENT" | "DISTRIBUTOR" | "FACTORY" | "SUPERADMIN" | string;

const PROCESS_CONFIG: Record<
    string,
    { title: string; subtitle: string }
> = {
    AGENT: {
        title: "Return Masuk - Agent",
        subtitle: "Terima dan teruskan return dari retail ke distributor",
    },
    DISTRIBUTOR: {
        title: "Return Masuk - Distributor",
        subtitle: "Terima dan teruskan return dari agent ke pabrik",
    },
    FACTORY: {
        title: "Return Masuk - Pabrik",
        subtitle: "Terima return dari distributor dan tandai selesai",
    },
    SUPERADMIN: {
        title: "Semua Return",
        subtitle: "Kelola seluruh return di sistem",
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
            />
        </div>
    );
}
