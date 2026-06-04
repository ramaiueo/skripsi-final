import { useState, useCallback } from "react";
import axios from "axios";
import axiosInstance from "../lib/axiosInstance";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type ReturnReason = "DAMAGED" | "EXPIRED" | "WRONG_PRODUCT" | "OTHER";
export type ReturnStatus =
    | "PENDING"
    | "AWAITING_DISTRIBUTOR_CONFIRM"
    | "AWAITING_FACTORY_APPROVAL"
    | "COMPLETED"
    | "REJECTED";

export type ReturnResolution = "REPLACE";

export type ReturnRequest = {
    id: string;
    labelId: string;
    initiatedBy: string;
    companyId: string;
    reason: ReturnReason;
    description: string | null;
    photoUrl: string | null;
    status: ReturnStatus;
    resolution?: ReturnResolution | null;
    replacementLabelId?: string | null;
    replacementInvoiceId?: string | null;
    createdAt: string;
    updatedAt: string;
    productName?: string;
    companyName?: string;
    initiatorName?: string;
};

export type ReturnRoleNote = {
    role: string;
    roleLabel: string;
    action: string;
    notes: string | null;
    handlerName: string | null;
    createdAt: string;
};

export type ReturnAttemptDetail = {
    id: string;
    reason: ReturnReason;
    description: string | null;
    status: ReturnStatus;
    photoUrl: string | null;
    hasPhoto: boolean;
    createdAt: string;
    retailCompanyName: string | null;
    initiatorName: string | null;
    roleNotes: ReturnRoleNote[];
};

export type ReturnCaseDetail = {
    labelId: string;
    productId: number;
    productName: string;
    attemptCount: number;
    latestStatus: ReturnStatus;
    attempts: ReturnAttemptDetail[];
};

export type ReturnAnalytics = {
    totalUniqueLabels: number;
    totalAttempts: number;
    totalReturns: number;
    returnsByProduct: { productId: number; productName: string; count: number }[];
    returnsByReason: { reason: ReturnReason; count: number; percentage: number }[];
    returnsByMonth: { month: string; count: number }[];
    returnCases: ReturnCaseDetail[];
};

export function useReturns() {
    const [returns, setReturns] = useState<ReturnRequest[]>([]);
    const [analytics, setAnalytics] = useState<ReturnAnalytics | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getToken = () => localStorage.getItem("access_token");

    const fetchReturns = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getToken();
            if (!token) {
                setReturns([]);
                return;
            }
            const res = await axiosInstance.get(`${API_URL}/returns`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
            setReturns(data);
        } catch (err: any) {
            setError(err.response?.data?.message || "Gagal memuat data return");
            setReturns([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const uploadPhoto = useCallback(async (file: File) => {
        const token = getToken();
        if (!token) throw new Error("Token tidak ditemukan");

        const formData = new FormData();
        formData.append("photo", file);

        const res = await axios.post(`${API_URL}/returns/upload`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
        });
        return res.data.photoUrl as string;
    }, []);

    const createReturn = useCallback(
        async (payload: {
            labelId: string;
            reason: ReturnReason;
            description?: string;
            photoUrl?: string;
        }) => {
            const token = getToken();
            if (!token) throw new Error("Token tidak ditemukan");

            const res = await axios.post(`${API_URL}/returns`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            return res.data as ReturnRequest;
        },
        []
    );

    const processReturn = useCallback(
        async (id: string, scannedLabelId: string, notes?: string) => {
            const token = getToken();
            if (!token) throw new Error("Token tidak ditemukan");

            const res = await axios.patch(
                `${API_URL}/returns/${id}/process`,
                { scannedLabelId, notes },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return res.data as ReturnRequest;
        },
        []
    );

    const rejectReturn = useCallback(
        async (id: string, scannedLabelId: string, notes: string) => {
            const token = getToken();
            if (!token) throw new Error("Token tidak ditemukan");

            const res = await axios.patch(
                `${API_URL}/returns/${id}/reject`,
                { scannedLabelId, notes },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return res.data as ReturnRequest;
        },
        []
    );

    const fetchAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const token = getToken();
            if (!token) return;

            const res = await axiosInstance.get(`${API_URL}/returns/analytics`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setAnalytics(res.data);
        } catch (err: any) {
            setError(err.response?.data?.message || "Gagal memuat analisis return");
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        returns,
        analytics,
        loading,
        error,
        fetchReturns,
        uploadPhoto,
        createReturn,
        processReturn,
        rejectReturn,
        fetchAnalytics,
    };
}

export const RETURN_REASON_LABELS: Record<ReturnReason, string> = {
    DAMAGED: "Rusak",
    EXPIRED: "Kadaluarsa",
    WRONG_PRODUCT: "Salah Produk",
    OTHER: "Lainnya",
};

export { RETURN_STATUS_LABELS } from "@/app/lib/returnFlowConfig";
