import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { KINDS, amountInWords, money, totals, type Doc } from "./doc";

function wrapLine(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines: string[] = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    if ((cur + " " + words[i]).length <= maxChars) {
      cur += " " + words[i];
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  return lines;
}

export async function generateDocumentPdf(
  doc: Doc,
  options: { logoDataUrl?: string; signatureDataUrl?: string; qrPngDataUrl?: string } = {},
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const size = doc.paperSize ?? "A4";
  const pageDims: [number, number] =
    size === "Letter"
      ? [612, 792]
      : size === "A5"
        ? [420, 595]
        : size === "Thermal80"
          ? [226, 620]
          : [595, 842];

  const [W, H] = pageDims;
  const margin = size === "Thermal80" ? 14 : 40;
  let page = pdf.addPage(pageDims);
  let y = H - margin;

  const k = KINDS[doc.kind];
  const t = totals(doc);
  const m = (n: number) => money(n, doc.currency);

  const ensureSpace = (needed: number) => {
    if (y - needed < margin + 24) {
      page = pdf.addPage(pageDims);
      y = H - margin;
    }
  };

  if (options.logoDataUrl) {
    try {
      const img = options.logoDataUrl.includes("image/png")
        ? await pdf.embedPng(options.logoDataUrl)
        : await pdf.embedJpg(options.logoDataUrl);
      const scale = Math.min(84 / img.width, 36 / img.height, 1);
      page.drawImage(img, {
        x: margin,
        y: y - img.height * scale,
        width: img.width * scale,
        height: img.height * scale,
      });
    } catch {
      /* ignore non-PNG/JPEG logo fallback */
    }
  }

  page.drawText(k.title.toUpperCase(), {
    x: margin,
    y: y - 16,
    size: size === "Thermal80" ? 14 : 20,
    font: bold,
    color: rgb(0.1, 0.1, 0.1),
  });

  const rightX = W - margin - 135;
  page.drawText(`No: ${doc.number || "-"}`, { x: rightX, y: y - 10, size: 9, font: bold });
  if (doc.date) page.drawText(`Date: ${doc.date}`, { x: rightX, y: y - 22, size: 8.5, font });
  if (k.date2 && doc.date2) page.drawText(`${k.date2}: ${doc.date2}`, { x: rightX, y: y - 34, size: 8.5, font });

  y -= 52;

  const fromLines = (doc.from || "-").split("\n");
  const toLines = (doc.to || "-").split("\n");
  const colW = (W - margin * 2 - 16) / 2;

  page.drawText(k.from, { x: margin, y, size: 8.5, font: bold, color: rgb(0.35, 0.35, 0.35) });
  if (size !== "Thermal80") {
    page.drawText(k.to, { x: margin + colW + 16, y, size: 8.5, font: bold, color: rgb(0.35, 0.35, 0.35) });
  }
  y -= 12;

  const partyRows = Math.max(fromLines.length, size === "Thermal80" ? 0 : toLines.length);
  for (let i = 0; i < partyRows; i++) {
    ensureSpace(14);
    if (fromLines[i]) page.drawText(fromLines[i].slice(0, 44), { x: margin, y, size: 9, font });
    if (size !== "Thermal80" && toLines[i]) {
      page.drawText(toLines[i].slice(0, 44), { x: margin + colW + 16, y, size: 9, font });
    }
    y -= 11;
  }

  y -= 10;
  page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1, color: rgb(0.8, 0.8, 0.8) });
  y -= 14;

  // Line items header
  if (doc.kind !== "receipt" || !doc.simpleMode) {
    ensureSpace(22);
    page.drawText("Description", { x: margin, y, size: 8.5, font: bold });
    page.drawText("Qty", { x: W - margin - 180, y, size: 8.5, font: bold });
    page.drawText("Rate", { x: W - margin - 125, y, size: 8.5, font: bold });
    page.drawText("Total", { x: W - margin - 60, y, size: 8.5, font: bold });
    y -= 12;

    doc.lines.forEach((l, idx) => {
      const wrapped = wrapLine(l.description || `Item ${idx + 1}`, size === "Thermal80" ? 20 : 42);
      ensureSpace(wrapped.length * 11 + 8);
      wrapped.forEach((wLine, wIdx) => {
        page.drawText(wLine, { x: margin, y: y - wIdx * 10, size: 8.5, font });
      });
      if (size !== "Thermal80") {
        page.drawText(String(l.quantity || (doc.kind === "payslip" ? "1" : "0")), { x: W - margin - 180, y, size: 8.5, font });
        page.drawText(m(Number(l.price) || 0), { x: W - margin - 125, y, size: 8.5, font });
      }
      page.drawText(m(t.lines[idx]?.total ?? 0), { x: W - margin - 60, y, size: 8.5, font: bold });
      y -= wrapped.length * 10 + 5;
    });
  }

  ensureSpace(90);
  y -= 8;
  page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1, color: rgb(0.2, 0.2, 0.2) });
  y -= 14;

  const summaryPairs: [string, string][] =
    doc.kind === "payslip"
      ? [
          ["Total earnings", m(t.earnings)],
          ["Total deductions", m(t.deductions)],
          ["Net pay", m(t.total)],
        ]
      : [
          ["Subtotal", m(t.subtotal)],
          ...(t.discount > 0 ? [["Line discount", `-${m(t.discount)}`] as [string, string]] : []),
          ...(t.docDiscountAmount > 0 ? [["Doc discount", `-${m(t.docDiscountAmount)}`] as [string, string]] : []),
          ...(t.tax > 0 ? [["Tax", m(t.tax)] as [string, string]] : []),
          ...(t.shipping > 0 ? [["Shipping", m(t.shipping)] as [string, string]] : []),
          ["Total", m(t.total)],
          ...(KINDS[doc.kind].paid && t.paid > 0
            ? ([
                ["Paid", m(t.paid)],
                [t.changeOrAdvance > 0 ? "Change / Advance" : "Balance due", m(t.changeOrAdvance > 0 ? t.changeOrAdvance : t.balance)],
              ] as [string, string][])
            : []),
        ];

  for (const [label, val] of summaryPairs) {
    ensureSpace(14);
    page.drawText(label, { x: W - margin - 165, y, size: 9, font: bold });
    page.drawText(val, { x: W - margin - 75, y, size: 9, font: bold });
    y -= 13;
  }

  const words = amountInWords(t.total, doc.currency);
  if (words) {
    ensureSpace(24);
    y -= 6;
    page.drawText(`Amount in words: ${words}`, { x: margin, y, size: 8.5, font });
    y -= 14;
  }

  if (options.qrPngDataUrl) {
    try {
      const qrImg = await pdf.embedPng(options.qrPngDataUrl);
      ensureSpace(64);
      page.drawImage(qrImg, { x: margin, y: y - 56, width: 56, height: 56 });
      y -= 64;
    } catch {
      /* ignore QR error */
    }
  }

  if (doc.notes) {
    for (const noteLine of doc.notes.split("\n")) {
      ensureSpace(12);
      page.drawText(noteLine.slice(0, 75), { x: margin, y, size: 8, font, color: rgb(0.35, 0.35, 0.35) });
      y -= 11;
    }
  }

  return pdf.save();
}
