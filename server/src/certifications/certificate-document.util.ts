import { promises as fs } from 'fs';
import * as path from 'path';

export type CertificateDocumentMeta = {
  filename: string;
  path: string;
  mimetype: string;
  size: number;
};

export async function saveCertificatePdf(
  certificateId: string,
  certificateName: string,
  pdfBuffer: Buffer,
): Promise<CertificateDocumentMeta> {
  const folder = path.join(process.cwd(), 'uploads', 'certificationDocs');
  await fs.mkdir(folder, { recursive: true });

  const safeId = certificateId.replace(/[^a-zA-Z0-9-_]/g, '');
  const diskName = `sertifikat-${safeId}.pdf`;
  const absolutePath = path.join(folder, diskName);

  await fs.writeFile(absolutePath, pdfBuffer);

  const displayName = `Sertifikat-${certificateName
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-') || 'ChainTrack'}.pdf`;

  return {
    filename: displayName,
    path: `uploads/certificationDocs/${diskName}`,
    mimetype: 'application/pdf',
    size: pdfBuffer.length,
  };
}
