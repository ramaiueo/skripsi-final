import { normalizeScannedId } from "./normalizeScannedId";

export type ResolvedScan =
    | { kind: "cert"; certificateId: string }
    | { kind: "label"; labelId: string };

const CERT_PREFIX = /^CHAINTRACK-CERT:(.+)$/i;
const CUID_LIKE = /^c[a-z0-9]{20,}$/i;

/** Ekstrak ID sertifikat dari URL, prefix, atau teks mentah. */
export function parseCertificateIdFromScan(raw: string): string | null {
    const code = normalizeScannedId(raw);
    if (!code) return null;

    const prefixed = code.match(CERT_PREFIX);
    if (prefixed?.[1]) return prefixed[1].trim();

    try {
        if (code.includes("://") || code.startsWith("/")) {
            const url = code.startsWith("/")
                ? new URL(code, "http://local")
                : new URL(code);
            const certParam = url.searchParams.get("cert");
            if (certParam?.trim()) return certParam.trim();
            const pathMatch = url.pathname.match(
                /\/(?:verify-cert|cert)\/([^/]+)\/?$/i
            );
            if (pathMatch?.[1]) return pathMatch[1].trim();
        }
    } catch {
        /* bukan URL */
    }

    if (CUID_LIKE.test(code) && !/^INVOICE-/i.test(code)) {
        return code;
    }

    return null;
}

export function resolveScannedCode(raw: string): ResolvedScan {
    const certId = parseCertificateIdFromScan(raw);
    if (certId) {
        return { kind: "cert", certificateId: certId };
    }
    return { kind: "label", labelId: normalizeScannedId(raw) };
}
