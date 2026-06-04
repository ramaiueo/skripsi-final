import PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';

export type CertificatePdfData = {
  id: string;
  name: string;
  details: string;
  expired: Date;
  issuedAt: Date;
  product: {
    name: string;
    description?: string;
  };
};

const COLORS = {
  deepTeal: '#064e3b',
  teal: '#0f766e',
  gold: '#a67c00',
  goldLight: '#d4af37',
  cream: '#fffdf7',
  creamDark: '#f5f0e6',
  ink: '#1c1917',
  muted: '#57534e',
  line: '#d6d3d1',
};

function formatDateId(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function truncateText(
  doc: InstanceType<typeof PDFDocument>,
  text: string,
  maxWidth: number,
  maxLines: number,
  fontSize: number,
): string {
  doc.fontSize(fontSize);
  const words = text.trim().split(/\s+/);
  let line = '';
  let lines = 0;
  const result: string[] = [];

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (doc.widthOfString(test) <= maxWidth) {
      line = test;
    } else {
      if (line) result.push(line);
      lines += 1;
      if (lines >= maxLines) break;
      line = word;
    }
  }
  if (lines < maxLines && line) result.push(line);

  if (lines >= maxLines) {
    const last = result[result.length - 1] ?? '';
    result[result.length - 1] =
      last.length > 4 ? `${last.slice(0, -3)}…` : '…';
  }
  return result.join('\n');
}

function drawWatermark(doc: InstanceType<typeof PDFDocument>, cx: number, cy: number) {
  doc.save();
  doc.opacity(0.04);
  doc.fontSize(72).fillColor(COLORS.teal);
  doc.rotate(-28, { origin: [cx, cy] });
  doc.text('ChainTrack', cx - 200, cy - 24, { width: 400, align: 'center' });
  doc.restore();
}

function drawCertificateFrame(
  doc: InstanceType<typeof PDFDocument>,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  doc.save();
  doc.rect(x, y, w, h).fill(COLORS.cream);
  doc.restore();

  const inset = 10;
  const ix = x + inset;
  const iy = y + inset;
  const iw = w - inset * 2;
  const ih = h - inset * 2;

  doc.lineWidth(2.5).strokeColor(COLORS.gold);
  doc.rect(ix, iy, iw, ih).stroke();

  doc.lineWidth(0.75).strokeColor(COLORS.teal);
  doc.rect(ix + 5, iy + 5, iw - 10, ih - 10).stroke();

  const corner = 22;
  const len = 28;
  doc.lineWidth(1.5).strokeColor(COLORS.goldLight);
  const corners: [number, number, number, number][] = [
    [ix, iy, 1, 1],
    [ix + iw, iy, -1, 1],
    [ix, iy + ih, 1, -1],
    [ix + iw, iy + ih, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    doc
      .moveTo(cx, cy + dy * corner)
      .lineTo(cx, cy)
      .lineTo(cx + dx * corner, cy)
      .stroke();
    doc
      .moveTo(cx + dx * len, cy)
      .lineTo(cx + dx * len, cy + dy * 6)
      .stroke();
    doc
      .moveTo(cx, cy + dy * len)
      .lineTo(cx + dx * 6, cy + dy * len)
      .stroke();
  }
}

function drawOrnamentLine(
  doc: InstanceType<typeof PDFDocument>,
  centerX: number,
  y: number,
  width: number,
) {
  const half = width / 2;
  doc.lineWidth(0.8).strokeColor(COLORS.gold);
  doc
    .moveTo(centerX - half, y)
    .lineTo(centerX - 24, y)
    .stroke();
  doc
    .moveTo(centerX + 24, y)
    .lineTo(centerX + half, y)
    .stroke();
  doc.fillColor(COLORS.goldLight);
  doc.circle(centerX, y, 3).fill();
  doc.circle(centerX - 18, y, 1.5).fill();
  doc.circle(centerX + 18, y, 1.5).fill();
}

function daysUntilExpiry(expired: Date): number {
  const ms = expired.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

function drawCheckRow(
  doc: InstanceType<typeof PDFDocument>,
  x: number,
  y: number,
  label: string,
  sublabel?: string,
) {
  const r = 5;
  const cx = x + r;
  const cy = y + 6;
  doc.save();
  doc.fillColor(COLORS.teal).circle(cx, cy, r).fill();
  doc.strokeColor('#ffffff').lineWidth(1.2);
  doc
    .moveTo(cx - 2.5, cy)
    .lineTo(cx - 0.5, cy + 2.5)
    .lineTo(cx + 3, cy - 2.5)
    .stroke();
  doc.restore();

  doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.ink);
  doc.text(label, x + 16, y);
  if (sublabel) {
    doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.muted);
    doc.text(sublabel, x + 16, y + 12, { width: 280 });
  }
}

function drawMiddleCompliancePanel(
  doc: InstanceType<typeof PDFDocument>,
  x: number,
  y: number,
  w: number,
  h: number,
  data: CertificatePdfData,
) {
  if (h < 72) return;

  const pad = 14;
  doc.roundedRect(x, y, w, h, 6).fillAndStroke(COLORS.creamDark, COLORS.line);

  const innerX = x + pad;
  const innerW = w - pad * 2;
  let cy = y + pad;

  doc.font('Helvetica-Bold').fontSize(9).fillColor(COLORS.deepTeal);
  doc.text('STATUS KEPATUHAN & VERIFIKASI', innerX, cy, {
    width: innerW,
    align: 'center',
  });
  cy += 16;

  drawOrnamentLine(doc, x + w / 2, cy, innerW * 0.5);
  cy += 18;

  const isActive = data.expired.getTime() > Date.now();
  const daysLeft = daysUntilExpiry(data.expired);
  const statusLabel = isActive ? 'AKTIF' : 'KADALUARSA';
  const statusColor = isActive ? COLORS.teal : '#b45309';

  const badgeW = 72;
  const badgeH = 22;
  const badgeX = x + w / 2 - badgeW / 2;
  const badgeY = cy;
  doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 11).fillAndStroke(statusColor, statusColor);
  doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff');
  doc.text(statusLabel, badgeX, badgeY + 6, { width: badgeW, align: 'center' });
  cy += badgeH + 10;

  if (isActive && daysLeft > 0) {
    doc.font('Helvetica').fontSize(7.5).fillColor(COLORS.muted);
    doc.text(`Masa berlaku tersisa ${daysLeft} hari`, innerX, cy, {
      width: innerW,
      align: 'center',
    });
    cy += 14;
  }

  const rowH = 28;
  const colW = (innerW - 12) / 2;
  const row1Y = cy;
  drawCheckRow(
    doc,
    innerX,
    row1Y,
    'Produk terdaftar resmi',
    'Tercatat dalam ChainTrack Registry',
  );
  drawCheckRow(
    doc,
    innerX + colW + 12,
    row1Y,
    'Sertifikasi legal produk',
    data.name,
  );

  const row2Y = row1Y + rowH + 8;
  drawCheckRow(
    doc,
    innerX,
    row2Y,
    'Verifikasi digital',
    'QR Code & pelacakan blockchain',
  );
  drawCheckRow(
    doc,
    innerX + colW + 12,
    row2Y,
    'Dokumen dapat diaudit',
    'Nomor sertifikat unik & terverifikasi',
  );

  const emblemY = row2Y + rowH + 14;
  const emblemCx = x + w / 2;
  const emblemR = Math.min(28, (y + h - emblemY - 12) / 2);
  if (emblemR >= 16) {
    doc.save();
    doc.lineWidth(1).strokeColor(COLORS.goldLight);
    doc.circle(emblemCx, emblemY + emblemR, emblemR).stroke();
    doc.circle(emblemCx, emblemY + emblemR, emblemR - 8).stroke();
    doc.font('Times-Bold').fontSize(9).fillColor(COLORS.deepTeal);
    doc.text('LEGAL', emblemCx - emblemR, emblemY + emblemR - 6, {
      width: emblemR * 2,
      align: 'center',
    });
    doc.font('Helvetica').fontSize(6).fillColor(COLORS.muted);
    doc.text('PRODUK', emblemCx - emblemR, emblemY + emblemR + 4, {
      width: emblemR * 2,
      align: 'center',
    });
    doc.restore();
  }
}

function drawOfficialSeal(
  doc: InstanceType<typeof PDFDocument>,
  cx: number,
  cy: number,
  radius: number,
) {
  doc.save();
  doc.lineWidth(2).strokeColor(COLORS.teal);
  doc.circle(cx, cy, radius).stroke();
  doc.lineWidth(1).strokeColor(COLORS.gold);
  doc.circle(cx, cy, radius - 5).stroke();

  doc.fillColor(COLORS.teal);
  doc.fontSize(7).font('Helvetica-Bold');
  doc.text('RESMI', cx - radius + 4, cy - radius + 10, {
    width: radius * 2 - 8,
    align: 'center',
  });
  doc.fontSize(6).font('Helvetica');
  doc.text('CHAINTRACK', cx - radius + 4, cy - 4, {
    width: radius * 2 - 8,
    align: 'center',
  });
  doc.fontSize(5).fillColor(COLORS.muted);
  doc.text('VERIFIED', cx - radius + 4, cy + 6, {
    width: radius * 2 - 8,
    align: 'center',
  });
  doc.restore();
}

/** Payload QR — URL halaman verifikasi ChainTrack. */
export function buildCertificateQrPayload(certificateId: string): string {
  const appOrigin =
    process.env.PUBLIC_APP_URL?.trim() ||
    process.env.CORS_ORIGIN?.split(',')[0]?.trim() ||
    'http://localhost:3000';
  const base = appOrigin.replace(/\/$/, '');
  return `${base}/scan-product?cert=${encodeURIComponent(certificateId)}`;
}

export async function generateCertificatePdf(
  data: CertificatePdfData,
): Promise<Buffer> {
  const qrPayload = buildCertificateQrPayload(data.id);
  const qrPng = await QRCode.toBuffer(qrPayload, {
    type: 'png',
    width: 140,
    margin: 1,
    errorCorrectionLevel: 'M',
  });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 0 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageW = doc.page.width;
    const pageH = doc.page.height;
    const frameX = 32;
    const frameY = 28;
    const frameW = pageW - 64;
    const frameH = pageH - 56;
    const cx = pageW / 2;
    const contentW = frameW - 80;
    const contentX = frameX + 40;

    drawCertificateFrame(doc, frameX, frameY, frameW, frameH);
    drawWatermark(doc, cx, frameY + frameH / 2);

    let y = frameY + 36;

    doc.fillColor(COLORS.teal).fontSize(9).font('Helvetica-Bold');
    doc.text('CHAINTRACK', contentX, y, { width: contentW, align: 'center' });
    y += 14;

    doc.fillColor(COLORS.deepTeal).font('Times-Bold').fontSize(26);
    doc.text('SERTIFIKAT', contentX, y, { width: contentW, align: 'center' });
    y += 30;

    doc.font('Times-Roman').fontSize(14).fillColor(COLORS.teal);
    doc.text('LEGAL PRODUK', contentX, y, { width: contentW, align: 'center' });
    y += 22;

    drawOrnamentLine(doc, cx, y, contentW * 0.55);
    y += 22;

    doc.font('Times-Italic').fontSize(11).fillColor(COLORS.muted);
    doc.text(
      'Dengan ini menyatakan bahwa produk berikut telah terdaftar dan memenuhi',
      contentX,
      y,
      { width: contentW, align: 'center', lineGap: 2 },
    );
    y = doc.y + 6;

    doc.text('persyaratan sertifikasi resmi dalam ekosistem ChainTrack:', contentX, y, {
      width: contentW,
      align: 'center',
    });
    y = doc.y + 18;

    doc.font('Times-Bold').fontSize(20).fillColor(COLORS.ink);
    doc.text(data.product.name, contentX, y, {
      width: contentW,
      align: 'center',
      lineGap: 2,
    });
    y = doc.y + 16;

    doc.font('Helvetica').fontSize(10).fillColor(COLORS.muted);
    doc.text('Nama sertifikasi', contentX, y, { width: contentW, align: 'center' });
    y += 14;

    doc.font('Helvetica-Bold').fontSize(16).fillColor(COLORS.deepTeal);
    doc.text(data.name, contentX, y, {
      width: contentW,
      align: 'center',
      lineGap: 2,
    });
    y = doc.y + 18;

    drawOrnamentLine(doc, cx, y, contentW * 0.4);
    y += 20;

    const detailsBody = truncateText(doc, data.details, contentW - 40, 4, 10);
    doc.font('Times-Roman').fontSize(10.5).fillColor(COLORS.ink);
    const quotePad = 16;
    doc.fillColor(COLORS.goldLight);
    doc.fontSize(28).text('\u201C', contentX + 4, y - 4);
    doc.fillColor(COLORS.ink);
    doc.font('Times-Roman').fontSize(10.5);
    doc.text(detailsBody, contentX + quotePad, y + 4, {
      width: contentW - quotePad * 2,
      align: 'center',
      lineGap: 4,
    });
    y = doc.y + 14;

    if (data.product.description?.trim()) {
      const desc = truncateText(
        doc,
        data.product.description.trim(),
        contentW - 24,
        2,
        8.5,
      );
      doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(COLORS.muted);
      doc.text(desc, contentX + 12, y, {
        width: contentW - 24,
        align: 'center',
        lineGap: 2,
      });
      y = doc.y + 12;
    }

    doc.font('Helvetica').fontSize(9).fillColor(COLORS.muted);
    const dateLine = `Diterbitkan ${formatDateId(data.issuedAt)}  ·  Berlaku hingga ${formatDateId(data.expired)}`;
    doc.text(dateLine, contentX, y, { width: contentW, align: 'center' });
    y += 24;

    const bottomY = frameY + frameH - 118;
    const middleTop = y + 8;
    const middleH = bottomY - middleTop - 12;
    drawMiddleCompliancePanel(doc, contentX, middleTop, contentW, middleH, data);
    const qrSize = 64;
    const qrX = contentX;
    const qrBoxY = bottomY;

    doc.lineWidth(0.5).strokeColor(COLORS.line);
    doc
      .moveTo(contentX, bottomY - 8)
      .lineTo(contentX + contentW, bottomY - 8)
      .stroke();

    doc.roundedRect(qrX, qrBoxY, qrSize + 16, qrSize + 28, 4);
    doc.fillAndStroke(COLORS.creamDark, COLORS.line);
    doc.image(qrPng, qrX + 8, qrBoxY + 8, { width: qrSize, height: qrSize });
    doc.fontSize(6.5).fillColor(COLORS.muted).font('Helvetica');
    doc.text('Scan verifikasi', qrX, qrBoxY + qrSize + 10, {
      width: qrSize + 16,
      align: 'center',
    });

    const metaX = qrX + qrSize + 36;
    const metaW = contentW - (qrSize + 52) - 70;
    doc.font('Helvetica-Bold').fontSize(8).fillColor(COLORS.muted);
    doc.text('NOMOR SERTIFIKAT', metaX, qrBoxY + 10);
    doc.font('Helvetica').fontSize(8).fillColor(COLORS.teal);
    doc.text(data.id, metaX, qrBoxY + 22, { width: metaW });
    doc.fontSize(7.5).fillColor(COLORS.muted);
    doc.text(
      'Dokumen ini dapat diverifikasi melalui QR Code di ekosistem pelacakan blockchain ChainTrack.',
      metaX,
      qrBoxY + 40,
      { width: metaW, lineGap: 2 },
    );

    drawOfficialSeal(doc, frameX + frameW - 52, qrBoxY + 36, 32);

    const sigY = frameY + frameH - 52;
    doc.strokeColor(COLORS.gold).lineWidth(0.6);
    doc
      .moveTo(cx - 90, sigY)
      .lineTo(cx + 90, sigY)
      .stroke();
    doc.font('Times-Bold').fontSize(11).fillColor(COLORS.deepTeal);
    doc.text('ChainTrack Registry', contentX, sigY + 8, {
      width: contentW,
      align: 'center',
    });
    doc.font('Helvetica').fontSize(7).fillColor(COLORS.muted);
    doc.text(
      'Sertifikat digital resmi · Food Traceability & Blockchain QR Tracking',
      contentX,
      sigY + 22,
      { width: contentW, align: 'center' },
    );

    doc.end();
  });
}
