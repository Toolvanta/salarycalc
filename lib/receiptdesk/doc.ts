/** Shared engine for invoice, quotation, receipt, payslip and purchase order documents. */

export type Kind = "invoice" | "quotation" | "receipt" | "payslip" | "purchase-order";
export type TemplateStyle = "classic" | "modern" | "compact";
export type PageFormat = "A4" | "Letter" | "A5" | "Thermal80";

/** Labels and numbering per document type. date2 is the second date/period field (null = not used). */
export const KINDS: Record<
  Kind,
  { title: string; prefix: string; from: string; to: string; date2: string | null; date2Type: "date" | "text"; paid: boolean }
> = {
  invoice: { title: "Invoice", prefix: "INV-", from: "From", to: "Bill to", date2: "Due date", date2Type: "date", paid: true },
  quotation: { title: "Quotation", prefix: "QUO-", from: "From", to: "Quote for", date2: "Valid until", date2Type: "date", paid: false },
  receipt: { title: "Receipt", prefix: "RCT-", from: "Received by", to: "Received from", date2: "Payment method", date2Type: "text", paid: true },
  payslip: { title: "Payslip", prefix: "PAY-", from: "Employer", to: "Employee", date2: "Pay period", date2Type: "text", paid: false },
  "purchase-order": { title: "Purchase Order", prefix: "PO-", from: "Buyer", to: "Vendor", date2: "Delivery date", date2Type: "date", paid: false },
};

/** One line as typed in the form (strings so inputs can be empty). */
export type LineInput = {
  description: string;
  quantity: string;
  price: string;
  discount: string;
  tax: string;
  deduction?: boolean;
  credit?: boolean;
  sku?: string;
  unit?: string;
  received?: string;
  optionGroup?: "A" | "B" | "";
};

export type Doc = {
  kind: Kind;
  number: string;
  date: string;
  date2: string;
  currency: string;
  from: string;
  to: string;
  lines: LineInput[];
  notes: string;
  shipping: string;
  paid: string;
  status?: string;
  paymentTerms?: string;
  docDiscountType?: "percent" | "amount";
  docDiscount?: string;
  template?: TemplateStyle;
  rtlLabels?: boolean;
  paymentLink?: string;
  // Receipt extras
  simpleMode?: boolean;
  paymentMethod?: string;
  paymentRef?: string;
  linkedInvoice?: string;
  paperSize?: PageFormat;
  // Quotation extras
  quoteTerms?: string;
  // Payslip extras
  employeeId?: string;
  designation?: string;
  department?: string;
  cnic?: string;
  empBank?: string;
  workingDays?: string;
  paidDays?: string;
  // Purchase order extras
  shipTo?: string;
  deliveryTerms?: string;
  requestedBy?: string;
  approvedBy?: string;
  convertedFrom?: string;
};

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** Empty -> fallback; otherwise a finite number of 0 or more (or negative when allowNegative), else NaN. */
function num(s: string | undefined, fallback: number, allowNegative = false): number {
  if (s === undefined || s.trim() === "") return fallback;
  const n = Number(s);
  if (!Number.isFinite(n)) return NaN;
  if (!allowNegative && n < 0) return NaN;
  return n;
}

/** Per line: amount = qty × price, discount % off that, tax % on the discounted amount; each rounded to 2 decimals. */
export function lineAmounts(quantity: number, price: number, discountPercent: number, taxPercent: number) {
  const amount = round2(quantity * price);
  const discount = round2((amount * discountPercent) / 100);
  const net = round2(amount - discount);
  const tax = round2((net * taxPercent) / 100);
  return { amount, discount, net, tax, total: round2(net + tax) };
}

export type TaxGroup = {
  rate: number;
  taxable: number;
  tax: number;
};

export type Totals = {
  lines: ReturnType<typeof lineAmounts>[];
  subtotal: number;
  discount: number;
  docDiscountAmount: number;
  tax: number;
  taxSummary: TaxGroup[];
  shipping: number;
  total: number;
  paid: number;
  balance: number;
  changeOrAdvance: number;
  /** Payslip only: earnings, deductions, pro-rata ratio (total = net pay). */
  earnings: number;
  deductions: number;
  proRataFactor: number;
  negativeNetWarning: boolean;
  error: string | null;
};

export function totals(doc: Doc): Totals {
  const payslip = doc.kind === "payslip";
  const receiptSimple = doc.kind === "receipt" && doc.simpleMode === true;
  let error: string | null = null;

  let proRataFactor = 1;
  if (payslip && doc.workingDays?.trim() && doc.paidDays?.trim()) {
    const wd = num(doc.workingDays, NaN);
    const pd = num(doc.paidDays, NaN);
    if (!Number.isFinite(wd) || !Number.isFinite(pd) || wd <= 0 || pd > wd) {
      error ??= "Paid days cannot exceed working days (and working days must be > 0).";
    } else {
      proRataFactor = pd / wd;
    }
  }

  const lines = receiptSimple
    ? []
    : doc.lines.map((l, i) => {
        const allowNeg = !payslip && l.credit === true;
        const q = payslip ? 1 : num(l.quantity, NaN, allowNeg);
        const p = num(l.price, NaN, allowNeg);
        const d = payslip ? 0 : num(l.discount, 0);
        const t = payslip ? 0 : num(l.tax, 0);
        if (![q, p, d, t].every(Number.isFinite) || d > 100 || (allowNeg && q * p > 0)) {
          error ??= allowNeg && q * p > 0
            ? `Line ${i + 1}: credit lines must have a negative amount.`
            : `Line ${i + 1}: enter ${payslip ? "an amount" : "a quantity and price"} of 0 or more${payslip ? "" : " (discount up to 100%)"}.`;
          return lineAmounts(0, 0, 0, 0);
        }
        const scaledPrice = payslip && !l.deduction ? round2(p * proRataFactor) : p;
        return lineAmounts(q, scaledPrice, d, t);
      });

  const sum = (pick: (x: ReturnType<typeof lineAmounts>, i: number) => number) =>
    round2(lines.reduce((a, x, i) => a + pick(x, i), 0));

  const shipping = payslip || receiptSimple ? 0 : num(doc.shipping, 0);
  const paid = KINDS[doc.kind].paid ? num(doc.paid, 0) : 0;
  if (!Number.isFinite(shipping) || !Number.isFinite(paid)) error ??= "Shipping and amount paid must be 0 or more.";
  if (receiptSimple && (!Number.isFinite(paid) || paid <= 0)) {
    error ??= "Receipt amount paid must be greater than 0.";
  }

  const docDiscRaw = payslip || receiptSimple ? 0 : num(doc.docDiscount, 0);
  if (!Number.isFinite(docDiscRaw) || (doc.docDiscountType === "percent" && docDiscRaw > 100)) {
    error ??= "Document discount must be 0 or more (and at most 100% if percentage).";
  }

  const lineNetSum = sum((x) => x.net);
  const docDiscountAmount =
    !payslip && !receiptSimple && Number.isFinite(docDiscRaw)
      ? doc.docDiscountType === "percent"
        ? round2((Math.max(0, lineNetSum) * docDiscRaw) / 100)
        : round2(docDiscRaw)
      : 0;

  const taxMap = new Map<number, { taxable: number; tax: number }>();
  if (!payslip && !receiptSimple) {
    lines.forEach((x, idx) => {
      const rate = num(doc.lines[idx]?.tax, 0);
      if (Number.isFinite(rate) && rate > 0) {
        const prev = taxMap.get(rate) ?? { taxable: 0, tax: 0 };
        prev.taxable = round2(prev.taxable + x.net);
        prev.tax = round2(prev.tax + x.tax);
        taxMap.set(rate, prev);
      }
    });
  }
  const taxSummary: TaxGroup[] = Array.from(taxMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([rate, v]) => ({ rate, taxable: v.taxable, tax: v.tax }));

  const earnings = payslip ? sum((x, i) => (doc.lines[i]?.deduction ? 0 : x.total)) : 0;
  const deductions = payslip ? sum((x, i) => (doc.lines[i]?.deduction ? x.total : 0)) : 0;
  const negativeNetWarning = payslip && deductions > earnings;

  const grossBeforeDocDiscount = payslip
    ? round2(earnings - deductions)
    : receiptSimple
      ? round2(paid || 0)
      : round2(sum((x) => x.total) + (shipping || 0));

  const total = payslip || receiptSimple ? grossBeforeDocDiscount : round2(grossBeforeDocDiscount - docDiscountAmount);
  const effectivePaid = paid || 0;
  const balance = round2(Math.max(0, total - effectivePaid));
  const changeOrAdvance = effectivePaid > total ? round2(effectivePaid - total) : 0;

  return {
    lines,
    subtotal: sum((x) => x.amount),
    discount: sum((x) => x.discount),
    docDiscountAmount,
    tax: sum((x) => x.tax),
    taxSummary,
    shipping: shipping || 0,
    total,
    paid: effectivePaid,
    balance: payslip ? 0 : balance,
    changeOrAdvance,
    earnings,
    deductions,
    proRataFactor,
    negativeNetWarning,
    error,
  };
}

/** "PKR 1,234.50" — always 2 decimals. */
export function money(n: number, currency: string): string {
  const s = n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return currency.trim() ? `${currency.trim()} ${s}` : s;
}

export function emptyLine(): LineInput {
  return { description: "", quantity: "1", price: "", discount: "", tax: "" };
}

export function newDoc(kind: Kind, date = ""): Doc {
  const defaultTerms = kind === "invoice" ? "net15" : kind === "quotation" ? "valid15" : "";
  return {
    kind,
    number: `${KINDS[kind].prefix}0001`,
    date,
    date2: date && defaultTerms ? dueDateFromTerms(date, defaultTerms) : "",
    currency: "PKR",
    from: "",
    to: "",
    lines:
      kind === "payslip"
        ? [
            { ...emptyLine(), description: "Basic salary" },
            { ...emptyLine(), description: "House rent allowance" },
            { ...emptyLine(), description: "Income tax", deduction: true },
          ]
        : [emptyLine()],
    notes: "",
    shipping: "",
    paid: "",
    status: "draft",
    paymentTerms: defaultTerms,
    template: "classic",
    docDiscountType: "percent",
    docDiscount: "",
    paymentMethod: kind === "receipt" ? "Bank Transfer" : undefined,
    paperSize: "A4",
    workingDays: kind === "payslip" ? "26" : undefined,
    paidDays: kind === "payslip" ? "26" : undefined,
  };
}

/** Auto-increments INV-0099 -> INV-0100 preserving prefix and minimum 4-digit padding. */
export function nextDocNumber(prefix: string, existingNumbers: string[]): string {
  let maxNum = 0;
  for (const numStr of existingNumbers) {
    const m = /(\d+)$/.exec(numStr.trim());
    if (m) {
      const val = Number(m[1]);
      if (Number.isFinite(val) && val > maxNum) maxNum = val;
    }
  }
  const next = maxNum + 1;
  return `${prefix}${String(next).padStart(4, "0")}`;
}

export function dueDateFromTerms(issueDate: string, terms: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(issueDate.trim());
  if (!m) return "";
  const days =
    terms === "receipt"
      ? 0
      : terms === "net7"
        ? 7
        : terms === "net15" || terms === "valid15"
          ? 15
          : terms === "net30" || terms === "valid30"
            ? 30
            : terms === "net45"
              ? 45
              : NaN;
  if (!Number.isFinite(days)) return "";
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function quoteToInvoice(quote: Doc, existingInvoiceNumbers: string[], issueDate: string): Doc {
  return {
    ...quote,
    kind: "invoice",
    number: nextDocNumber(KINDS.invoice.prefix, existingInvoiceNumbers),
    date: issueDate || quote.date,
    date2: dueDateFromTerms(issueDate || quote.date, "net15"),
    status: "draft",
    paymentTerms: "net15",
    convertedFrom: quote.number,
  };
}

export function quoteExpiryStatus(quote: Doc, todayIso: string): "expired" | "valid" | "none" {
  if (!quote.date2 || !/^\d{4}-\d{2}-\d{2}$/.test(quote.date2)) return "none";
  if (!todayIso || !/^\d{4}-\d{2}-\d{2}$/.test(todayIso)) return "valid";
  return quote.date2 < todayIso ? "expired" : "valid";
}

export function poDeliveryStatus(doc: Doc): { status: "draft" | "partial" | "closed"; overReceived: boolean } {
  let orderedTotal = 0;
  let receivedTotal = 0;
  let overReceived = false;
  for (const l of doc.lines) {
    const q = Math.max(0, Number(l.quantity) || 0);
    const r = Math.max(0, Number(l.received) || 0);
    if (r > q && q >= 0) overReceived = true;
    orderedTotal += q;
    receivedTotal += r;
  }
  if (receivedTotal <= 0) return { status: "draft", overReceived };
  if (receivedTotal >= orderedTotal && orderedTotal > 0) return { status: "closed", overReceived };
  return { status: "partial", overReceived };
}

/** Pure helper returning paper dimensions & column widths for compact A5 / 80mm / 58mm thermal slips. */
export function thermalColumns(widthMm: 80 | 58 | 148): {
  widthMm: number;
  descChars: number;
  qtyChars: number;
  amtChars: number;
} {
  if (widthMm === 58) return { widthMm: 58, descChars: 16, qtyChars: 4, amtChars: 10 };
  if (widthMm === 80) return { widthMm: 80, descChars: 24, qtyChars: 5, amtChars: 12 };
  return { widthMm: 148, descChars: 42, qtyChars: 6, amtChars: 14 };
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigitsWords(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`;
}

function threeDigitsWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + " Hundred" : ""}${h && rem ? " " : ""}${rem ? twoDigitsWords(rem) : ""}`;
}

export function numberToWords(n: number, system: "south-asian" | "international" = "south-asian"): string {
  const whole = Math.floor(Math.abs(n));
  if (whole === 0) return "Zero";
  if (system === "international") {
    const scales = ["", "Thousand", "Million", "Billion", "Trillion"];
    let val = whole;
    const parts: string[] = [];
    let i = 0;
    while (val > 0 && i < scales.length) {
      const chunk = val % 1000;
      if (chunk > 0) parts.unshift(`${threeDigitsWords(chunk)}${scales[i] ? " " + scales[i] : ""}`);
      val = Math.floor(val / 1000);
      i++;
    }
    return parts.join(" ");
  }

  // South Asian: Crore / Lakh / Thousand / Hundred
  const parts: string[] = [];
  let rem = whole;
  const crore = Math.floor(rem / 10000000);
  rem %= 10000000;
  if (crore > 0) parts.push(`${twoDigitsWords(crore) || numberToWords(crore, "south-asian")} Crore`);
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  if (lakh > 0) parts.push(`${twoDigitsWords(lakh)} Lakh`);
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;
  if (thousand > 0) parts.push(`${twoDigitsWords(thousand)} Thousand`);
  if (rem > 0) parts.push(threeDigitsWords(rem));
  return parts.join(" ");
}

export function amountInWords(amount: number, currency = "PKR"): string {
  if (!Number.isFinite(amount)) return "";
  const curr = currency.trim().toUpperCase();
  const isSouthAsian = curr === "PKR" || curr === "INR" || curr === "RS" || curr === "BDT";
  const prefix =
    curr === "PKR" || curr === "INR" || curr === "RS"
      ? "Rupees"
      : curr === "USD" || curr === "$"
        ? "US Dollars"
        : curr === "EUR" || curr === "€"
          ? "Euros"
          : curr === "GBP" || curr === "£"
            ? "Pounds"
            : curr === "AED"
              ? "AED"
              : curr === "SAR"
                ? "Saudi Riyals"
                : curr || "Amount";
  const subUnit = isSouthAsian ? "Paisa" : "Cents";
  const rounded = round2(Math.abs(amount));
  const whole = Math.floor(rounded);
  const sub = Math.round((rounded - whole) * 100);
  const mainText = numberToWords(whole, isSouthAsian ? "south-asian" : "international");
  const sign = amount < 0 ? "Minus " : "";
  if (sub > 0) {
    return `${sign}${prefix} ${mainText} and ${twoDigitsWords(sub)} ${subUnit} Only`;
  }
  return `${sign}${prefix} ${mainText} Only`;
}

/** Parse ?currency=&lines= JSON payload from shop-split/sales-tax-gst handoff. */
export function parseQueryPrefill(search: string): { currency?: string; lines?: LineInput[] } {
  if (!search) return {};
  const params = new URLSearchParams(search);
  const out: { currency?: string; lines?: LineInput[] } = {};
  const currency = params.get("currency")?.trim();
  if (currency) out.currency = currency.slice(0, 12);
  const linesRaw = params.get("lines");
  if (linesRaw) {
    try {
      const parsed = JSON.parse(linesRaw) as unknown;
      if (Array.isArray(parsed)) {
        const mapped: LineInput[] = [];
        for (const item of parsed) {
          if (!item || typeof item !== "object") continue;
          const x = item as Record<string, unknown>;
          mapped.push({
            description: typeof x.description === "string" ? x.description : "Item",
            quantity: x.quantity !== undefined ? String(x.quantity) : "1",
            price: x.price !== undefined ? String(x.price) : "0",
            discount: x.discount !== undefined ? String(x.discount) : "",
            tax: x.tax !== undefined ? String(x.tax) : "",
          });
        }
        if (mapped.length) out.lines = mapped;
      }
    } catch {
      /* ignore invalid query payload */
    }
  }
  return out;
}

/** Reads a saved/exported JSON document. Throws an Error with a readable message if it is not one. Keeps the given kind. */
export function parseDoc(text: string, kind: Kind): Doc {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as Doc).lines)) throw new Error("This JSON is not a saved document.");
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
  const base = newDoc(kind);
  return {
    ...base,
    kind,
    number: str(r.number),
    date: str(r.date),
    date2: str(r.date2),
    currency: typeof r.currency === "string" ? r.currency : base.currency,
    from: str(r.from),
    to: str(r.to),
    notes: str(r.notes),
    shipping: str(r.shipping),
    paid: str(r.paid),
    status: str(r.status) || "draft",
    paymentTerms: str(r.paymentTerms),
    docDiscountType: r.docDiscountType === "amount" ? "amount" : "percent",
    docDiscount: str(r.docDiscount),
    template: r.template === "modern" || r.template === "compact" ? r.template : "classic",
    rtlLabels: r.rtlLabels === true,
    paymentLink: str(r.paymentLink),
    simpleMode: r.simpleMode === true,
    paymentMethod: str(r.paymentMethod) || base.paymentMethod,
    paymentRef: str(r.paymentRef),
    linkedInvoice: str(r.linkedInvoice),
    paperSize:
      r.paperSize === "Letter" || r.paperSize === "A5" || r.paperSize === "Thermal80" ? r.paperSize : "A4",
    quoteTerms: str(r.quoteTerms),
    employeeId: str(r.employeeId),
    designation: str(r.designation),
    department: str(r.department),
    cnic: str(r.cnic),
    empBank: str(r.empBank),
    workingDays: str(r.workingDays) || base.workingDays,
    paidDays: str(r.paidDays) || base.paidDays,
    shipTo: str(r.shipTo),
    deliveryTerms: str(r.deliveryTerms),
    requestedBy: str(r.requestedBy),
    approvedBy: str(r.approvedBy),
    convertedFrom: str(r.convertedFrom),
    lines: (r.lines as unknown[]).map((l) => {
      const x = (l && typeof l === "object" ? l : {}) as Record<string, unknown>;
      return {
        description: str(x.description),
        quantity: str(x.quantity),
        price: str(x.price),
        discount: str(x.discount),
        tax: str(x.tax),
        deduction: x.deduction === true,
        credit: x.credit === true,
        sku: str(x.sku),
        unit: str(x.unit),
        received: str(x.received),
        optionGroup: x.optionGroup === "A" || x.optionGroup === "B" ? x.optionGroup : "",
      };
    }),
  };
}
