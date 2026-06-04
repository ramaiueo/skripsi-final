export const INVOICE_STATUS_LABEL: Record<string, string> = {
    FACTORY_DONE: "Selesai di pabrik",
    WAITING_DISTRIBUTOR: "Menunggu distributor",
    DISTRIBUTOR_ACCEPTED: "Diterima distributor",
    WAITING_AGENT: "Menunggu agen",
    AGENT_ACCEPTED: "Diterima agen",
    WAITING_RETAIL: "Menunggu retail",
    RETAIL_ACCEPTED: "Diterima retail",
    ARRIVED_AT_RETAIL: "Tiba di retail",
    PURCHASED_BY_CUSTOMER: "Dibeli konsumen",
    RETURNED: "Return / defect",
};

export const INVOICE_STATUS_CLASS: Record<string, string> = {
    FACTORY_DONE: "bg-emerald-100 text-emerald-800 border-emerald-200",
    WAITING_DISTRIBUTOR: "bg-amber-100 text-amber-800 border-amber-200",
    DISTRIBUTOR_ACCEPTED: "bg-blue-100 text-blue-800 border-blue-200",
    WAITING_AGENT: "bg-amber-100 text-amber-800 border-amber-200",
    AGENT_ACCEPTED: "bg-blue-100 text-blue-800 border-blue-200",
    WAITING_RETAIL: "bg-amber-100 text-amber-800 border-amber-200",
    RETAIL_ACCEPTED: "bg-blue-100 text-blue-800 border-blue-200",
    ARRIVED_AT_RETAIL: "bg-teal-100 text-teal-800 border-teal-200",
    PURCHASED_BY_CUSTOMER: "bg-violet-100 text-violet-800 border-violet-200",
    RETURNED: "bg-red-100 text-red-800 border-red-200",
};

export function invoiceStatusLabel(status: string) {
    return INVOICE_STATUS_LABEL[status] ?? status.replace(/_/g, " ");
}

export function invoiceStatusClass(status: string) {
    return (
        INVOICE_STATUS_CLASS[status] ??
        "bg-slate-100 text-slate-700 border-slate-200"
    );
}
