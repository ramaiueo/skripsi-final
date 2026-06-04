import { useState, useCallback } from "react";
import axios from "axios";
import axiosInstance from "../lib/axiosInstance";

export type QcResult = "PASSED" | "FAILED";

export type QcChecklist = {
    id: string;
    invoiceId: string;
    productName: string;
    batchNumber: string;
    productionDate: string;
    expiredDate: string;
    weightOk: boolean;
    sealOk: boolean;
    labelOk: boolean;
    result: QcResult;
    notes: string | null;
    checkedBy: string;
    checkerName?: string;
    companyId: string;
    createdAt: string;
    updatedAt: string;
    labelIds?: string[];
};

export type QcPendingInvoice = {
    invoiceId: string;
    productId: number;
    productName: string;
    labelCount: number;
    status: string;
    suggestedBatchNumber: string;
    existingQc?: QcChecklist | null;
};

export type CreateQcChecklistDto = {
    invoiceId: string;
    productName: string;
    batchNumber: string;
    productionDate: string;
    expiredDate: string;
    weightOk: boolean;
    sealOk: boolean;
    labelOk: boolean;
    result: QcResult;
    notes?: string;
};

export const QC_RESULT_LABELS: Record<QcResult, string> = {
    PASSED: "Lolos QC",
    FAILED: "Tidak Lolos QC",
};

export function useQcChecklist() {
    const [checklists, setChecklists] = useState<QcChecklist[]>([]);
    const [pending, setPending] = useState<QcPendingInvoice[]>([]);
    const [current, setCurrent] = useState<QcChecklist | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getToken = () => localStorage.getItem("access_token");

    const fetchPending = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getToken();
            if (!token) {
                setPending([]);
                return;
            }
            const res = await axiosInstance.get(
                `${process.env.NEXT_PUBLIC_API_URL}/qc-checklist/pending`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setPending(Array.isArray(res.data) ? res.data : []);
        } catch (err: unknown) {
            const msg =
                axios.isAxiosError(err) && err.response?.data?.message
                    ? String(err.response.data.message)
                    : "Gagal memuat daftar QC";
            setError(msg);
            setPending([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchAll = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getToken();
            if (!token) {
                setChecklists([]);
                return;
            }
            const res = await axiosInstance.get(
                `${process.env.NEXT_PUBLIC_API_URL}/qc-checklist`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setChecklists(Array.isArray(res.data) ? res.data : []);
        } catch (err: unknown) {
            const msg =
                axios.isAxiosError(err) && err.response?.data?.message
                    ? String(err.response.data.message)
                    : "Gagal memuat riwayat QC";
            setError(msg);
            setChecklists([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchByInvoice = useCallback(async (invoiceId: string) => {
        try {
            setLoading(true);
            setError(null);
            const token = getToken();
            if (!token) return null;
            const res = await axiosInstance.get(
                `${process.env.NEXT_PUBLIC_API_URL}/qc-checklist/invoice/${invoiceId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            const data = res.data as QcChecklist | null;
            setCurrent(data);
            return data;
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                setCurrent(null);
                return null;
            }
            const msg =
                axios.isAxiosError(err) && err.response?.data?.message
                    ? String(err.response.data.message)
                    : "Gagal memuat data QC";
            setError(msg);
            setCurrent(null);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const submitQc = useCallback(async (dto: CreateQcChecklistDto) => {
        const token = getToken();
        if (!token) throw new Error("Sesi login tidak ditemukan");
        const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/qc-checklist`,
            dto,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return res.data as QcChecklist;
    }, []);

    return {
        checklists,
        pending,
        current,
        loading,
        error,
        fetchPending,
        fetchAll,
        fetchByInvoice,
        submitQc,
        setCurrent,
    };
}
