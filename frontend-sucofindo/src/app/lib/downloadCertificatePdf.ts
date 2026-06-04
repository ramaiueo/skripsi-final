import axios from "axios";
import { getPDFUrl } from "./path";
import { certificateDocumentPdfFilename } from "./pdfFilenames";

export async function downloadCertificatePdf(options: {
    filePath: string;
    certificateId: string;
    certificateName?: string;
}): Promise<void> {
    const { filePath, certificateId, certificateName } = options;
    const res = await axios.get(getPDFUrl(filePath), { responseType: "blob" });

    const blob = new Blob([res.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = certificateDocumentPdfFilename(
        certificateId,
        certificateName
    );
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}
