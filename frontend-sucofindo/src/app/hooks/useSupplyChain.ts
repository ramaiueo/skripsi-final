"use client";

import { useCallback, useState } from "react";
import axiosInstance from "../lib/axiosInstance";
import { extractApiMessage } from "../lib/apiError";
import { CompanyType } from "../type/types";

export type SupplyChainPartner = {
    linkId: string;
    id: string;
    name: string;
    companyType: CompanyType;
};

export type SupplyChainOverview = {
    companyId: string;
    companyName: string;
    companyType: CompanyType;
    expectedDownstreamType: CompanyType | null;
    downstream: SupplyChainPartner[];
    upstream: SupplyChainPartner[];
};

export function useSupplyChain(companyId: string | undefined) {
    const [overview, setOverview] = useState<SupplyChainOverview | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchOverview = useCallback(async () => {
        if (!companyId) return null;
        try {
            setLoading(true);
            setError(null);
            const token = localStorage.getItem("access_token");
            const res = await axiosInstance.get<SupplyChainOverview>(
                `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/supply-chain`,
                {
                    headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : undefined,
                }
            );
            setOverview(res.data);
            return res.data;
        } catch (err: unknown) {
            const msg = extractApiMessage(
                err,
                "Gagal memuat rantai supply chain"
            );
            setError(msg);
            setOverview(null);
            return null;
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    const addPartner = useCallback(
        async (childCompanyId: string) => {
            if (!companyId) return null;
            try {
                setLoading(true);
                setError(null);
                const token = localStorage.getItem("access_token");
                const res = await axiosInstance.post<SupplyChainOverview>(
                    `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/supply-chain`,
                    { childCompanyId },
                    {
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : undefined,
                    }
                );
                setOverview(res.data);
                return res.data;
            } catch (err: unknown) {
                const msg = extractApiMessage(err, "Gagal menambah mitra");
                setError(msg);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [companyId]
    );

    const removePartner = useCallback(
        async (childCompanyId: string) => {
            if (!companyId) return null;
            try {
                setLoading(true);
                setError(null);
                const token = localStorage.getItem("access_token");
                const res = await axiosInstance.delete<SupplyChainOverview>(
                    `${process.env.NEXT_PUBLIC_API_URL}/companies/${companyId}/supply-chain/${childCompanyId}`,
                    {
                        headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : undefined,
                    }
                );
                setOverview(res.data);
                return res.data;
            } catch (err: unknown) {
                const msg = extractApiMessage(err, "Gagal menghapus mitra");
                setError(msg);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        [companyId]
    );

    return {
        overview,
        loading,
        error,
        fetchOverview,
        addPartner,
        removePartner,
        setError,
    };
}
