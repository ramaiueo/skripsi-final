import { useCallback, useState } from "react";
import axios from "axios";

export type CustomerJourney = {
    labelId: string;
    currentStatus: string;
    product: {
        id: number;
        name: string;
        description: string;
        factoryName: string;
    };
    batch: {
        batchNumber: string;
        productionDate: string;
        expiredDate: string;
        invoiceId: string;
    } | null;
    qc: {
        result: "PASSED" | "FAILED";
        conditionNote: string;
        checkedAt: string;
    } | null;
    timeline: {
        id: string;
        stageLabel: string;
        title: string;
        description: string;
        companyName: string;
        companyType: string;
        handlerName: string | null;
        occurredAt: string;
        conditionNote: string;
        isReturnEvent: boolean;
    }[];
};

export function useCustomerJourney() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchJourney = useCallback(async (labelId: string) => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get<CustomerJourney>(
                `${process.env.NEXT_PUBLIC_API_URL}/labels/${encodeURIComponent(labelId)}/journey`
            );
            return res.data;
        } catch (err: unknown) {
            const msg =
                axios.isAxiosError(err) && err.response?.status === 404
                    ? "Kode QR tidak terdaftar di sistem ChainTrack."
                    : axios.isAxiosError(err) && err.response?.data?.message
                      ? String(err.response.data.message)
                      : "Gagal memuat data perjalanan produk.";
            setError(msg);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    return { fetchJourney, loading, error };
}
