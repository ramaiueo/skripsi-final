import { BadRequestException } from '@nestjs/common';

export function normalizeScannedId(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** Pastikan QR yang discan adalah label yang sama dengan return request. */
export function assertScannedMatchesReturnLabel(
  scanned: string,
  expectedLabelId: string,
): void {
  const code = normalizeScannedId(scanned);
  const expected = normalizeScannedId(expectedLabelId);

  if (!code) {
    throw new BadRequestException('Kode QR label wajib discan untuk verifikasi');
  }

  if (code === expected) return;

  if (code.startsWith(`${expected}-`)) return;

  const labelSuffix = code.match(/^(INVOICE-.+)-\d{4}$/);
  if (labelSuffix && labelSuffix[1] === expected.replace(/-\d{4}$/, '')) {
    throw new BadRequestException(
      'Scan kode label produk (bukan invoice). Contoh: INVOICE-...-0001',
    );
  }

  throw new BadRequestException(
    `QR tidak cocok. Diharapkan label "${expected}", discan "${code}"`,
  );
}
