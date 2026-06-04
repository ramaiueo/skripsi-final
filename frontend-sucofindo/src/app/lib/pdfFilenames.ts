/** Nama file aman untuk unduhan PDF (tanpa karakter invalid). */
export function sanitizePdfBasename(id: string): string {
    return id.replace(/[^a-zA-Z0-9-_]/g, "_");
}

/** Dokumen invoice resmi ChainTrack (administrasi / pengiriman). */
export function invoiceDocumentPdfFilename(invoiceId: string): string {
    return `dokumen-invoice-${sanitizePdfBasename(invoiceId)}.pdf`;
}

/** Stiker QR per unit produk (cetak di pabrik). */
export function labelQrPdfFilename(invoiceId: string): string {
    return `stiker-qr-${sanitizePdfBasename(invoiceId)}.pdf`;
}

/** Dokumen sertifikat legal produk ChainTrack. */
export function certificateDocumentPdfFilename(
    certificateId: string,
    certificateName?: string
): string {
    if (certificateName?.trim()) {
        const safe = certificateName
            .trim()
            .replace(/[^a-zA-Z0-9\s-]/g, "")
            .replace(/\s+/g, "-")
            .slice(0, 48);
        if (safe) return `sertifikat-${safe}.pdf`;
    }
    return `sertifikat-${sanitizePdfBasename(certificateId)}.pdf`;
}
