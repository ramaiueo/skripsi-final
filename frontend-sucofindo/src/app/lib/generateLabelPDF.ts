import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { labelQrPdfFilename } from "./pdfFilenames";

type InvoiceForPdf = {
    id: string;
    labelIds: string[];
};

type Options = {
    titleText?: string;
    fontFamily?: string;
    labelTextSize?: number;
    marginMm?: number;
    /** Kolom × baris stiker per halaman (default 3×4 = 12 stiker, QR lebih besar) */
    gridCols?: number;
    gridRows?: number;
};

const BRAND = {
    navy: [30, 58, 138] as [number, number, number],
    navyLight: [239, 246, 255] as [number, number, number],
    slate: [71, 85, 105] as [number, number, number],
    slateDark: [15, 23, 42] as [number, number, number],
    border: [226, 232, 240] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
};

function setFill(doc: jsPDF, rgb: [number, number, number]) {
    doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setDraw(doc: jsPDF, rgb: [number, number, number]) {
    doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: [number, number, number]) {
    doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function drawPageHeader(
    doc: jsPDF,
    pageW: number,
    opts: {
        title: string;
        subtitle: string;
        rightLabel?: string;
        heightMm?: number;
    }
) {
    const h = opts.heightMm ?? 16;
    setFill(doc, BRAND.navy);
    doc.rect(0, 0, pageW, h, "F");

    doc.setFont("helvetica", "bold");
    setText(doc, BRAND.white);
    doc.setFontSize(11);
    doc.text("ChainTrack", 12, 7);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text("Label QR Pabrik", 12, 11.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(opts.title, pageW / 2, 8, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.text(opts.subtitle, pageW / 2, 12.5, { align: "center" });

    if (opts.rightLabel) {
        doc.setFontSize(7);
        doc.text(opts.rightLabel, pageW - 12, 10, { align: "right" });
    }

    return h;
}

function extractProductName(invoiceId: string): string {
    const match = invoiceId.match(/^INVOICE-\d+-(.+)-(\d{3})$/i);
    if (match) {
        return match[1].replace(/-/g, " ");
    }
    return invoiceId;
}

function extractBatchCode(invoiceId: string): string {
    const match = invoiceId.match(/-(\d{3})$/);
    return match ? `Batch ${match[1]}` : "";
}

function parseLabelMeta(labelId: string) {
    const seq = labelId.split("-").pop() ?? labelId;
    return {
        seq,
        seqDisplay: `#${seq}`,
    };
}

async function qrDataUrl(
    value: string,
    size: "large" | "small"
): Promise<string> {
    return QRCode.toDataURL(value, {
        errorCorrectionLevel: "M",
        margin: size === "large" ? 2 : 1,
        scale: size === "large" ? 10 : 5,
    });
}

function drawStickerCell(
    doc: jsPDF,
    params: {
        x: number;
        y: number;
        w: number;
        h: number;
        labelId: string;
        qrDataUrl: string;
        fontFamily: string;
        labelTextSize: number;
        productName: string;
    }
) {
    const { x, y, w, h, labelId, qrDataUrl, fontFamily, labelTextSize, productName } =
        params;
    const pad = 2;
    const meta = parseLabelMeta(labelId);

    setDraw(doc, BRAND.border);
    setFill(doc, BRAND.white);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, w, h, 2, 2, "FD");

    setDraw(doc, BRAND.border);
    doc.setLineDashPattern([1.5, 1.5], 0);
    doc.rect(x + 0.5, y + 0.5, w - 1, h - 1, "S");
    doc.setLineDashPattern([], 0);

    const headerH = 7;
    setFill(doc, BRAND.navyLight);
    doc.rect(x + pad, y + pad, w - pad * 2, headerH, "F");

    doc.setFont(fontFamily, "bold");
    setText(doc, BRAND.navy);
    doc.setFontSize(9);
    doc.text(meta.seqDisplay, x + w / 2, y + pad + 4.5, { align: "center" });

    doc.setFont(fontFamily, "normal");
    setText(doc, BRAND.slate);
    doc.setFontSize(5.5);
    const productLine = doc.splitTextToSize(productName, w - pad * 4);
    doc.text(productLine, x + w / 2, y + pad + headerH + 3, {
        align: "center",
        maxWidth: w - pad * 4,
    });

    const qrSize = Math.min(w - pad * 4, h - 28, 38);
    const qrX = x + (w - qrSize) / 2;
    const qrY = y + pad + headerH + 8;

    doc.addImage(qrDataUrl, "PNG", qrX, qrY, qrSize, qrSize);

    doc.setFont(fontFamily, "normal");
    setText(doc, BRAND.slateDark);
    doc.setFontSize(Math.max(4.5, labelTextSize * 0.45));
    const idLines = doc.splitTextToSize(labelId, w - pad * 3);
    const textY = qrY + qrSize + 2.5;
    doc.text(idLines, x + w / 2, textY, {
        align: "center",
        maxWidth: w - pad * 3,
    });

    setText(doc, BRAND.slate);
    doc.setFontSize(4.5);
    doc.text("Scan · ChainTrack", x + w / 2, y + h - pad - 2, {
        align: "center",
    });
}

export async function generateLabelPDF(
    invoice: InvoiceForPdf,
    opts: Options = {}
) {
    const {
        fontFamily = "helvetica",
        labelTextSize = 6,
        marginMm = 10,
        gridCols = 3,
        gridRows = 4,
    } = opts;

    const labels = invoice.labelIds ?? [];
    const productName = extractProductName(invoice.id);
    const batchCode = extractBatchCode(invoice.id);
    const generatedAt = new Date().toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });

    const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    const coverHeaderH = drawPageHeader(doc, pageW, {
        title: "Dokumen Label QR Batch",
        subtitle: "Pabrik · Siap cetak & tempel ke unit produk",
        heightMm: 18,
    });

    let y = coverHeaderH + 10;

    doc.setFont(fontFamily, "bold");
    setText(doc, BRAND.slateDark);
    doc.setFontSize(14);
    doc.text(productName, 14, y);
    y += 8;

    doc.setFont(fontFamily, "normal");
    setText(doc, BRAND.slate);
    doc.setFontSize(9);
    doc.text(`Invoice: ${invoice.id}`, 14, y);
    y += 5;
    if (batchCode) {
        doc.text(batchCode, 14, y);
        y += 5;
    }
    doc.text(`Total label: ${labels.length} unit`, 14, y);
    y += 5;
    doc.text(`Digenerate: ${generatedAt}`, 14, y);
    y += 10;

    const infoBoxH = 22;
    setFill(doc, BRAND.navyLight);
    setDraw(doc, BRAND.border);
    doc.setLineWidth(0.2);
    doc.roundedRect(14, y, pageW - 28, infoBoxH, 3, 3, "FD");
    doc.setFont(fontFamily, "normal");
    setText(doc, BRAND.slateDark);
    doc.setFontSize(8);
    doc.text("Petunjuk pabrik:", 18, y + 6);
    setText(doc, BRAND.slate);
    doc.setFontSize(7);
    const tips = [
        "• Halaman 2 dst.: stiker QR per unit — potong mengikuti garis kotak.",
        "• Tempel satu stiker per barang; nomor #0001, #0002, … sesuai urutan produksi.",
        "• Halaman ini: QR batch invoice untuk verifikasi & administrasi.",
    ];
    tips.forEach((line, i) => doc.text(line, 18, y + 11 + i * 4));

    y += infoBoxH + 12;

    const invoiceQr = await qrDataUrl(invoice.id, "large");
    const coverQrSize = 52;
    const boxPad = 6;
    const boxInnerTextW = pageW - 56;

    doc.setFont(fontFamily, "normal");
    doc.setFontSize(6.5);
    const coverIdLines = doc.splitTextToSize(invoice.id, boxInnerTextW);
    const idLineHeight = 3.4;
    const captionLineH = 4.5;
    const gapAfterQr = 5;

    const qrBlockContentH =
        coverQrSize +
        gapAfterQr +
        captionLineH +
        2 +
        coverIdLines.length * idLineHeight;
    const boxH = qrBlockContentH + boxPad * 2;
    const boxW = Math.min(pageW - 32, coverQrSize + 40);
    const boxX = (pageW - boxW) / 2;
    const boxY = y;

    setFill(doc, BRAND.white);
    setDraw(doc, BRAND.navy);
    doc.setLineWidth(0.35);
    doc.roundedRect(boxX, boxY, boxW, boxH, 4, 4, "FD");

    const qrX = (pageW - coverQrSize) / 2;
    const qrY = boxY + boxPad;
    doc.addImage(invoiceQr, "PNG", qrX, qrY, coverQrSize, coverQrSize);

    let textY = qrY + coverQrSize + gapAfterQr;
    doc.setFont(fontFamily, "bold");
    setText(doc, BRAND.navy);
    doc.setFontSize(8);
    doc.text("QR BATCH INVOICE", pageW / 2, textY, { align: "center" });

    textY += captionLineH + 1;
    doc.setFont(fontFamily, "normal");
    setText(doc, BRAND.slate);
    doc.setFontSize(6.5);
    doc.text(coverIdLines, pageW / 2, textY, {
        align: "center",
        maxWidth: boxInnerTextW,
    });

    setText(doc, BRAND.slate);
    doc.setFontSize(7);
    doc.text(
        `Lanjut ke ${Math.ceil(labels.length / (gridCols * gridRows))} halaman stiker`,
        pageW / 2,
        pageH - 12,
        { align: "center" }
    );

    if (labels.length === 0) {
        doc.save(labelQrPdfFilename(invoice.id));
        return;
    }

    const perPage = gridCols * gridRows;
    const gridTopDefault = 20;
    const footerH = 8;

    for (let start = 0; start < labels.length; start += perPage) {
        doc.addPage();
        const pageSlice = labels.slice(start, start + perPage);
        const pageNum = Math.floor(start / perPage) + 1;
        const totalPages = Math.ceil(labels.length / perPage);

        const headerH = drawPageHeader(doc, pageW, {
            title: productName,
            subtitle: `${invoice.id} · Stiker unit ${start + 1}–${start + pageSlice.length} dari ${labels.length}`,
            rightLabel: `Hal. ${pageNum}/${totalPages}`,
            heightMm: 16,
        });

        const gridTop = headerH + 4;
        const gridW = pageW - marginMm * 2;
        const gridH = pageH - gridTop - footerH - marginMm;
        const cellW = gridW / gridCols;
        const cellH = gridH / gridRows;
        const gap = 1.5;

        const qrUrls = await Promise.all(
            pageSlice.map((id) => qrDataUrl(id, "small"))
        );

        for (let idx = 0; idx < pageSlice.length; idx++) {
            const r = Math.floor(idx / gridCols);
            const c = idx % gridCols;
            const cellX = marginMm + c * cellW + gap / 2;
            const cellY = gridTop + r * cellH + gap / 2;

            drawStickerCell(doc, {
                x: cellX,
                y: cellY,
                w: cellW - gap,
                h: cellH - gap,
                labelId: pageSlice[idx],
                qrDataUrl: qrUrls[idx],
                fontFamily,
                labelTextSize,
                productName,
            });
        }

        setText(doc, BRAND.slate);
        doc.setFont(fontFamily, "normal");
        doc.setFontSize(6);
        doc.text(
            "Potong di garis kotak · Satu stiker = satu unit · Jangan lipat QR",
            pageW / 2,
            pageH - 6,
            { align: "center" }
        );
    }

    doc.save(labelQrPdfFilename(invoice.id));
}
