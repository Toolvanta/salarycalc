import { test } from "node:test";
import assert from "node:assert/strict";
import {
  amountInWords,
  dueDateFromTerms,
  lineAmounts,
  money,
  newDoc,
  nextDocNumber,
  parseDoc,
  parseQueryPrefill,
  poDeliveryStatus,
  quoteExpiryStatus,
  quoteToInvoice,
  round2,
  thermalColumns,
  totals,
  type Doc,
} from "./doc.ts";

const line = (quantity: string, price: string, discount = "", tax = "", description = "x") => ({
  description,
  quantity,
  price,
  discount,
  tax,
});

test("line: discount first, then tax on the discounted amount, rounded per line", () => {
  assert.deepEqual(lineAmounts(3, 33.335, 10, 17), { amount: 100.01, discount: 10, net: 90.01, tax: 15.3, total: 105.31 });
  assert.equal(round2(1.005), 1.01);
});

test("invoice totals with shipping, tax summary, document discount, and partial payment", () => {
  const doc: Doc = {
    ...newDoc("invoice"),
    lines: [line("2", "500", "10", "18"), line("1", "250")],
    shipping: "100",
    paid: "500",
    docDiscountType: "amount",
    docDiscount: "12",
  };
  const t = totals(doc);
  assert.equal(t.error, null);
  assert.equal(t.subtotal, 1250);
  assert.equal(t.discount, 100);
  assert.equal(t.docDiscountAmount, 12);
  assert.equal(t.tax, 162);
  assert.equal(t.taxSummary.length, 1);
  assert.deepEqual(t.taxSummary[0], { rate: 18, taxable: 900, tax: 162 });
  assert.equal(t.total, 1400);
  assert.equal(t.balance, 900);
});

test("paid is ignored where the document has no payment (quotation)", () => {
  const t = totals({ ...newDoc("quotation"), lines: [line("1", "100")], paid: "40" });
  assert.equal(t.balance, 100);
});

test("payslip: earnings minus deductions, pro-rata, and negative net warning", () => {
  const doc: Doc = {
    ...newDoc("payslip"),
    workingDays: "20",
    paidDays: "10",
    lines: [
      { ...line("", "100000"), deduction: false },
      { ...line("", "80000"), deduction: true },
    ],
  };
  const t = totals(doc);
  assert.equal(t.error, null);
  assert.equal(t.proRataFactor, 0.5);
  assert.equal(t.earnings, 50000);
  assert.equal(t.deductions, 80000);
  assert.equal(t.total, -30000);
  assert.equal(t.negativeNetWarning, true);

  const badDays = totals({ ...doc, workingDays: "20", paidDays: "25" });
  assert.match(badDays.error ?? "", /Paid days/);
});

test("simple receipt mode, change/advance, and zero rejection", () => {
  const simple = totals({ ...newDoc("receipt"), simpleMode: true, paid: "15000" });
  assert.equal(simple.error, null);
  assert.equal(simple.total, 15000);

  const zero = totals({ ...newDoc("receipt"), simpleMode: true, paid: "0" });
  assert.match(zero.error ?? "", /greater than 0/);

  const advance = totals({ ...newDoc("receipt"), lines: [line("1", "500")], paid: "700" });
  assert.equal(advance.balance, 0);
  assert.equal(advance.changeOrAdvance, 200);
});

test("explicit credit line allows negative amount, non-credit rejects negative", () => {
  const creditDoc: Doc = {
    ...newDoc("invoice"),
    lines: [line("1", "1000"), { ...line("1", "-200"), credit: true }],
  };
  const t = totals(creditDoc);
  assert.equal(t.error, null);
  assert.equal(t.total, 800);

  assert.match(totals({ ...newDoc("invoice"), lines: [line("1", "-50")] }).error ?? "", /Line 1/);
});

test("nextDocNumber, dueDateFromTerms, quoteToInvoice, expiry & PO delivery status", () => {
  assert.equal(nextDocNumber("INV-", ["INV-0001", "INV-0099"]), "INV-0100");
  assert.equal(dueDateFromTerms("2026-01-20", "net15"), "2026-02-04");
  const quote: Doc = { ...newDoc("quotation", "2026-01-01"), number: "QUO-0007", to: "Beta Co", lines: [line("2", "500", "10", "18")] };
  assert.equal(quoteExpiryStatus(quote, "2026-02-01"), "expired");
  const inv = quoteToInvoice(quote, ["INV-0003"], "2026-02-01");
  assert.equal(inv.kind, "invoice");
  assert.equal(inv.number, "INV-0004");
  assert.equal(inv.convertedFrom, "QUO-0007");
  assert.equal(inv.lines[0].tax, "18");

  const po: Doc = {
    ...newDoc("purchase-order"),
    lines: [{ ...line("10", "50"), sku: "SKU-1", unit: "pcs", received: "4" }],
  };
  assert.deepEqual(poDeliveryStatus(po), { status: "partial", overReceived: false });
  assert.deepEqual(thermalColumns(80), { widthMm: 80, descChars: 24, qtyChars: 5, amtChars: 12 });
});

test("amountInWords formats PKR lakh/crore and USD millions", () => {
  assert.equal(amountInWords(125450, "PKR"), "Rupees One Lakh Twenty Five Thousand Four Hundred Fifty Only");
  assert.equal(amountInWords(1250000.5, "USD"), "US Dollars One Million Two Hundred Fifty Thousand and Fifty Cents Only");
});

test("money, query prefill, and SKU round-trip JSON parsing", () => {
  assert.equal(money(1234.5, "PKR"), "PKR 1,234.50");
  const prefill = parseQueryPrefill('?currency=PKR&lines=[{"description":"Consult","quantity":2,"price":5000,"tax":16}]');
  assert.equal(prefill.currency, "PKR");
  assert.equal(prefill.lines?.[0].tax, "16");

  const doc: Doc = {
    ...newDoc("purchase-order"),
    to: "Vendor X",
    lines: [{ ...line("2", "9.99"), sku: "P-100", unit: "box", received: "1" }],
  };
  const back = parseDoc(JSON.stringify(doc), "purchase-order");
  assert.equal(back.lines[0].sku, "P-100");
  assert.equal(back.lines[0].unit, "box");
  assert.equal(back.lines[0].received, "1");
  assert.throws(() => parseDoc("{", "invoice"), /not valid JSON/);
  assert.throws(() => parseDoc('{"a":1}', "invoice"), /not a saved document/);
});
