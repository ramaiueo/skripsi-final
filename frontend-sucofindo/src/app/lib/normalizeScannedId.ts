/** Trim whitespace dari hasil scan QR / input manual. */
export function normalizeScannedId(raw: string): string {
    return raw.trim().replace(/\s+/g, " ");
}

/**
 * Invoice ID dari scan invoice QR atau label anak (…-0001).
 */
export function resolveInvoiceIdFromScan(
    scanned: string,
    expectedInvoiceId?: string
): string {
    const code = normalizeScannedId(scanned);
    const expected = expectedInvoiceId?.trim();

    if (!code) return expected ?? "";

    if (expected && code === expected) return expected;
    if (expected && code.startsWith(`${expected}-`)) return expected;

    const labelSuffix = code.match(/^(INVOICE-.+)-\d{4}$/);
    if (labelSuffix) return labelSuffix[1];

    return code;
}
