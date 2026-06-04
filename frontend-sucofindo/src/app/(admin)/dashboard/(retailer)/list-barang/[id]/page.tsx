'use client'

import { useParams } from "next/navigation";
import DetailedLabels from "../../../admincomponents/DetailedLabels";

export default function LabelDetailPage() {
    const { id } = useParams<{ id: string }>();
        
    if (!id) {
        return (
            <div className="flex min-h-[12rem] items-center justify-center text-slate-500">
                Memuat...
            </div>
        )
    }

    return <DetailedLabels labelId={id} />
}