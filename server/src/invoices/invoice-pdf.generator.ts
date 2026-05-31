import PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import { LabelStatus, CompanyType } from '@prisma/client';

export type InvoicePdfData = {
  id: string;
  status: LabelStatus;
  createdAt: Date;
  product: {
    name: string;
    description: string;
    price: number;
  };
  sender: {
    name: string;
    type: CompanyType;
  };
  receiver: {
    name: string;
    type: CompanyType;
  } | null;
  quantity: number;
  labelIds: string[];
};

const STATUS_LABELS: Record<LabelStatus, string> = {
  [LabelStatus.FACTORY_DONE]: 'Selesai di Pabrik',
  [LabelStatus.WAITING_DISTRIBUTOR]: 'Menunggu Distributor',
  [LabelStatus.DISTRIBUTOR_ACCEPTED]: 'Diterima Distributor',
  [LabelStatus.WAITING_AGENT]: 'Menunggu Agen',
  [LabelStatus.AGENT_ACCEPTED]: 'Diterima Agen',
  [LabelStatus.WAITING_RETAIL]: 'Menunggu Retail',
  [LabelStatus.RETAIL_ACCEPTED]: 'Diterima Retail',
  [LabelStatus.ARRIVED_AT_RETAIL]: 'Tiba di Retail',
  [LabelStatus.PURCHASED_BY_CUSTOMER]: 'Dibeli Konsumen',
  [LabelStatus.RETURNED]: 'Diretur',
};

const COMPANY_TYPE_LABELS: Partial<Record<CompanyType, string>> = {
  [CompanyType.FACTORY]: 'Factory / Pabrik',
  [CompanyType.DISTRIBUTOR]: 'Distributor',
  [CompanyType.AGENT]: 'Agen',
  [CompanyType.RETAIL]: 'Retail',
  [CompanyType.CONSUMER]: 'Konsumen',
};

function companyTypeLabel(type: CompanyType): string {
  return COMPANY_TYPE_LABELS[type] ?? type;
}

function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateId(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function drawWatermark(doc: InstanceType<typeof PDFDocument>) {
  doc.save();
  doc.opacity(0.06);
  doc.fontSize(56).fillColor('#1e3a8a');
  doc.rotate(-35, { origin: [doc.page.width / 2, doc.page.height / 2] });
  doc.text('ChainTrack', doc.page.width / 2 - 180, doc.page.height / 2 - 30, {
    width: 400,
    align: 'center',
  });
  doc.restore();
}

export async function generateInvoicePdf(
  data: InvoicePdfData,
): Promise<Buffer> {
  const qrPng = await QRCode.toBuffer(data.id, {
    type: 'png',
    width: 200,
    margin: 1,
    errorCorrectionLevel: 'M',
  });

  const unitPrice = data.product.price;
  const lineTotal = unitPrice * data.quantity;
  const statusLabel = STATUS_LABELS[data.status] ?? data.status;

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    drawWatermark(doc);

    // Header bar
    doc.rect(0, 0, doc.page.width, 72).fill('#1e3a8a');
    doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold');
    doc.text('ChainTrack', 48, 22);
    doc.fontSize(10).font('Helvetica');
    doc.text('Blockchain Supply Chain Invoice', 48, 48);

    doc.fontSize(9).text('INVOICE RESMI', doc.page.width - 48 - 120, 28, {
      width: 120,
      align: 'right',
    });

    doc.fillColor('#0f172a');
    let y = 96;

    doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', 48, y);
    y += 28;

    doc.fontSize(10).font('Helvetica');
    doc.fillColor('#475569');
    doc.text('Nomor Invoice', 48, y);
    doc.fillColor('#0f172a').font('Helvetica-Bold');
    doc.text(data.id, 160, y);
    y += 18;

    doc.font('Helvetica').fillColor('#475569');
    doc.text('Tanggal Transaksi', 48, y);
    doc.fillColor('#0f172a').font('Helvetica-Bold');
    doc.text(formatDateId(data.createdAt), 160, y);
    y += 18;

    doc.font('Helvetica').fillColor('#475569');
    doc.text('Status Pengiriman', 48, y);
    doc.fillColor('#1d4ed8').font('Helvetica-Bold');
    doc.text(statusLabel, 160, y, { width: 320 });
    y += 32;

    // Companies row
    const colW = (doc.page.width - 96 - 16) / 2;

    doc.roundedRect(48, y, colW, 88, 6).fillAndStroke('#f8fafc', '#e2e8f0');
    doc.fillColor('#64748b').fontSize(9).font('Helvetica-Bold');
    doc.text('PENGIRIM', 58, y + 10);
    doc.fillColor('#0f172a').fontSize(11).font('Helvetica-Bold');
    doc.text(data.sender.name, 58, y + 26, { width: colW - 20 });
    doc.font('Helvetica').fontSize(9).fillColor('#475569');
    doc.text(companyTypeLabel(data.sender.type), 58, y + 44, {
      width: colW - 20,
    });

    const rx = 48 + colW + 16;
    doc.roundedRect(rx, y, colW, 88, 6).fillAndStroke('#f0fdf4', '#bbf7d0');
    doc.fillColor('#64748b').fontSize(9).font('Helvetica-Bold');
    doc.text('PENERIMA', rx + 10, y + 10);
    doc.fillColor('#0f172a').fontSize(11).font('Helvetica-Bold');
    doc.text(data.receiver?.name ?? '— Belum ditentukan —', rx + 10, y + 26, {
      width: colW - 20,
    });
    doc.font('Helvetica').fontSize(9).fillColor('#475569');
    doc.text(
      data.receiver
        ? companyTypeLabel(data.receiver.type)
        : 'Menunggu penugasan',
      rx + 10,
      y + 44,
      { width: colW - 20 },
    );

    y += 108;

    // Products table
    doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold');
    doc.text('Rincian Produk', 48, y);
    y += 20;

    const tableX = 48;
    const tableW = doc.page.width - 96;
    const colWidths = [tableW * 0.4, tableW * 0.15, tableW * 0.22, tableW * 0.23];
    const headers = ['Produk', 'Qty', 'Harga Satuan', 'Total'];
    const rowH = 28;

    doc.rect(tableX, y, tableW, rowH).fill('#1e3a8a');
    doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold');
    let cx = tableX + 8;
    headers.forEach((h, i) => {
      doc.text(h, cx, y + 9, { width: colWidths[i] - 8 });
      cx += colWidths[i];
    });
    y += rowH;

    doc.rect(tableX, y, tableW, rowH * 2).fill('#ffffff').stroke('#e2e8f0');
    doc.fillColor('#0f172a').font('Helvetica').fontSize(9);
    cx = tableX + 8;
    const cells = [
      data.product.name,
      String(data.quantity),
      formatIdr(unitPrice),
      formatIdr(lineTotal),
    ];
    cells.forEach((cell, i) => {
      doc.text(cell, cx, y + 10, { width: colWidths[i] - 8 });
      if (i === 0) {
        doc.fontSize(8).fillColor('#64748b');
        doc.text(
          data.product.description.substring(0, 80) +
            (data.product.description.length > 80 ? '…' : ''),
          cx,
          y + 22,
          { width: colWidths[i] - 8 },
        );
        doc.fillColor('#0f172a').fontSize(9);
      }
      cx += colWidths[i];
    });
    y += rowH * 2 + 8;

    doc.rect(tableX, y, tableW, 24).fill('#eff6ff');
    doc.fillColor('#1e3a8a').font('Helvetica-Bold').fontSize(10);
    doc.text('TOTAL', tableX + 8, y + 7);
    doc.text(formatIdr(lineTotal), tableX, y + 7, {
      width: tableW - 16,
      align: 'right',
    });
    y += 40;

    // QR + footer
    const qrSize = 100;
    doc.image(qrPng, 48, y, { width: qrSize, height: qrSize });
    doc.fillColor('#475569').fontSize(9).font('Helvetica');
    doc.text('QR Code Invoice', 48, y + qrSize + 6);
    doc.fontSize(8).text('Scan untuk verifikasi di ChainTrack', 48, y + qrSize + 18);

    doc.fillColor('#64748b').fontSize(8);
    doc.text(
      `Dokumen ini digenerate otomatis oleh sistem ChainTrack.\nJumlah label terdaftar: ${data.quantity} unit.`,
      48 + qrSize + 24,
      y + 8,
      { width: tableW - qrSize - 24, align: 'left' },
    );

    const footerY = doc.page.height - 48;
    doc.moveTo(48, footerY).lineTo(doc.page.width - 48, footerY).stroke('#cbd5e1');
    doc.fillColor('#94a3b8').fontSize(8);
    doc.text(
      '© ChainTrack — Food Traceability & Blockchain QR Tracking',
      48,
      footerY + 10,
      { align: 'center', width: doc.page.width - 96 },
    );

    doc.end();
  });
}
