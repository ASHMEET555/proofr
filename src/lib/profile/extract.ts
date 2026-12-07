import mammoth from "mammoth";
import { execFile } from "node:child_process";
import { extractText, getDocumentProxy } from "unpdf";
import { isScannedOrLowText } from "./structured";

export function ocrAvailable(): Promise<boolean> {
  return new Promise((resolve) => execFile("tesseract", ["--version"], (err) => resolve(!err)));
}

const MAX_BYTES = 5 * 1024 * 1024;

export async function extractCvText(
  buffer: Buffer,
  filename: string,
): Promise<{ text: string; kind: "pdf" | "docx" | "text" }> {
  if (buffer.byteLength > MAX_BYTES) {
    throw new Error("CV file must be 5 MB or smaller.");
  }
  const lower = filename.toLowerCase();
  if (lower.endsWith(".pdf")) {
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    try {
      const { text } = await extractText(pdf, { mergePages: true });
      const cleaned = text.trim();
      if (isScannedOrLowText(cleaned)) {
        const hasOcr = await ocrAvailable();
        throw new Error(hasOcr
          ? "This looks like a scanned PDF. OCR preprocessing (OCRmyPDF) is required before upload — run ocrmypdf input.pdf output.pdf, then upload the result."
          : "This looks like a scanned/image PDF with no embedded text. Enable local OCR: install Tesseract (and OCRmyPDF to preprocess PDFs), then upload the OCR-processed PDF. No text was saved.");
      }
      return { text: cleaned, kind: "pdf" };
    } finally {
      await pdf.loadingTask.destroy();
    }
  }
  if (lower.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer });
    return { text: result.value.trim(), kind: "docx" };
  }
  if (lower.endsWith(".txt")) {
    return { text: buffer.toString("utf8").trim(), kind: "text" };
  }
  throw new Error("Upload a PDF, DOCX, or TXT file.");
}