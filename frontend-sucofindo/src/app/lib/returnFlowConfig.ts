import type { ReturnStatus } from "@/app/hooks/useReturns";

export const RETURN_FLOW_STEPS = [
    { key: "RETAIL", label: "Retail", description: "Buat return request" },
    { key: "AGENT", label: "Agent", description: "Review & setujui/tolak" },
    {
        key: "DISTRIBUTOR",
        label: "Distributor",
        description: "Konfirmasi penerimaan",
    },
    {
        key: "FACTORY",
        label: "Pabrik",
        description: "Final approval + replace",
    },
] as const;

export const RETURN_STATUS_LABELS: Record<ReturnStatus, string> = {
    PENDING: "Menunggu Review Agent",
    AWAITING_DISTRIBUTOR_CONFIRM: "Menunggu Konfirmasi Distributor",
    AWAITING_FACTORY_APPROVAL: "Menunggu Approval Pabrik",
    COMPLETED: "Selesai (Replace)",
    REJECTED: "Ditolak",
};

export function getActiveStepIndex(status: ReturnStatus): number {
    switch (status) {
        case "PENDING":
            return 1;
        case "AWAITING_DISTRIBUTOR_CONFIRM":
            return 2;
        case "AWAITING_FACTORY_APPROVAL":
            return 3;
        case "COMPLETED":
            return 4;
        case "REJECTED":
            return -1;
        default:
            return 0;
    }
}

export type ReturnProcessRole = "AGENT" | "DISTRIBUTOR" | "FACTORY";

export const RETURN_ROLE_ACTIONS: Record<
    ReturnProcessRole,
    { approve: string; reject: string; approveHint: string }
> = {
    AGENT: {
        approve: "Setujui Return",
        reject: "Tolak Return",
        approveHint: "Scan QR label lalu setujui untuk meneruskan ke distributor",
    },
    DISTRIBUTOR: {
        approve: "Konfirmasi Diterima",
        reject: "Tolak Penerimaan",
        approveHint: "Scan QR label untuk verifikasi barang yang diterima",
    },
    FACTORY: {
        approve: "Setujui Final & Terbitkan Replace",
        reject: "Tolak Return",
        approveHint:
            "Scan QR label, sistem akan menerbitkan invoice & label pengganti",
    },
};
