import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PDFDocument, StandardFonts } from "pdf-lib";

async function main() {
  const txt = path.join(process.cwd(), "data", "samples", "ananya-rao", "cv.txt");
  const out = path.join(process.cwd(), "data", "samples", "ananya-rao", "cv.pdf");
  const text = readFileSync(txt, "utf8");
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([612, 792]);
  const lines = text.split("\n");
  let y = 740;
  page.drawText("Fictional demo CV — Ananya Rao", { x: 48, y, size: 11, font });
  y -= 24;
  for (const line of lines) {
    page.drawText(line.slice(0, 90) || " ", { x: 48, y, size: 11, font });
    y -= 16;
  }
  writeFileSync(out, await pdf.save());
  console.log(`wrote ${out}`);
}

void main();
