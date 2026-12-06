import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";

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
      return { text: text.trim(), kind: "pdf" };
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