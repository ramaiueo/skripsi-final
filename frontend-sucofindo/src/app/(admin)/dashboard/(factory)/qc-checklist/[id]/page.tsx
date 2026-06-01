"use client";

import { useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import QcChecklistForm from "../../../admincomponents/QcChecklistForm";
import { useQcChecklist } from "@/app/hooks/useQcChecklist";

export default function QcChecklistDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { pending, fetchPending } = useQcChecklist();

    const invoiceId = id ? decodeURIComponent(id) : "";

    useEffect(() => {
        fetchPending();
    }, [fetchPending]);

    const pendingInfo = useMemo(
        () => pending.find((p) => p.invoiceId === invoiceId) ?? null,
        [pending, invoiceId]
    );

    if (!invoiceId) {
        return <div className="p-6 text-slate-500">Memuat...</div>;
    }

    return (
        <div className="flex w-full justify-center p-2 sm:p-4">
            <QcChecklistForm invoiceId={invoiceId} pendingInfo={pendingInfo} />
        </div>
    );
}
