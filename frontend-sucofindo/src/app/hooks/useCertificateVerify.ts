import { useCallback, useState } from "react";
import axios from "axios";
import { Certificate } from "../type/types";

export type CertificateVerification = Certificate & {
    isExpired: boolean;
    product: {
        id: number;
        name: string;
        description: string;
    };
};

export function useCertificateVerify() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchVerification = useCallback(async (certificateId: string) => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get<CertificateVerification>(
                `${process.env.NEXT_PUBLIC_API_URL}/certifications/verify/${encodeURIComponent(certificateId.trim())}`
            );
            return res.data;
        } catch (err: unknown) {
            const msg =
                axios.isAxiosError(err) && err.response?.status === 404
                    ? "Sertifikat tidak ditemukan di ChainTrack."
                    : axios.isAxiosError(err) && err.response?.data?.message
                      ? String(err.response.data.message)
                      : "Gagal memverifikasi sertifikat.";
            setError(msg);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    return { fetchVerification, loading, error };
}
