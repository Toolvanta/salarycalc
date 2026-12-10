"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent } from "react";
import { downloadBlob, downloadText, safeStorage } from "#shared/core";
import { Field } from "#shared/ui";
import {
  KINDS,
  amountInWords,
  dueDateFromTerms,
  emptyLine,
  money,
  newDoc,
  nextDocNumber,
  parseDoc,
  parseQueryPrefill,
  poDeliveryStatus,
  quoteExpiryStatus,
  quoteToInvoice,
  totals,
  type Doc,
  type Kind,
  type LineInput,
  type PageFormat,
  type TemplateStyle,
} from "../../lib/receiptdesk/doc";
import {
  loadClients,
  loadHistory,
  loadItems,
  loadProfile,
  saveClients,
  saveHistory,
  saveItems,
  saveProfile,
  type BusinessProfile,
  type SavedClient,
  type SavedItem,
  type SavedRecord,
} from "../../lib/receiptdesk/storage";

const LazyExtrasDrawer = lazy(() => import("./DocExtrasDrawer"));

function makeId(prefix: string): string {
  return `${prefix}:${Date.now()}`;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function DocumentTool({ kind }: { kind: Kind }) {
  const k = KINDS[kind];
  const key = `invoice-and-billing:draft:${kind}`;
  const [doc, setDoc] = useState<Doc>(() => newDoc(kind));
  const [restored, setRestored] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const [profile, setProfile] = useState<BusinessProfile>({
    fromText: "",
    ntnStrn: "",
    bankDetails: "",
    logoDataUrl: "",
    signatureDataUrl: "",
  });
  const [history, setHistory] = useState<SavedRecord[]>([]);
  const [clients, setClients] = useState<SavedClient[]>([]);
  const [items, setItems] = useState<SavedItem[]>([]);
  const [drawer, setDrawer] = useState<"history" | "profile" | "catalogue" | "batch" | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [grnPrint, setGrnPrint] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const payslip = kind === "payslip";
  const receipt = kind === "receipt";
  const quote = kind === "quotation";
  const po = kind === "purchase-order";
  const rtl = doc.rtlLabels === true;

  useEffect(() => {
    let active = true;
    const saved = safeStorage.get(key);
    let initial = newDoc(kind, today());
    if (saved) {
      try {
        initial = parseDoc(saved, kind);
      } catch {
        /* ignore corrupt draft */
      }
    }
    if (typeof window !== "undefined" && window.location.search) {
      const prefill = parseQueryPrefill(window.location.search);
      if (prefill.currency) initial.currency = prefill.currency;
      if (prefill.lines) initial.lines = prefill.lines;
    }

    Promise.resolve().then(async () => {
      if (!active) return;
      setDoc(initial);
      setRestored(true);
      setClients(loadClients());
      setItems(loadItems());
      const [p, h] = await Promise.all([loadProfile(), loadHistory()]);
      if (!active) return;
      setProfile(p);
      setHistory(h);
    });

    return () => {
      active = false;
    };
  }, [key, kind]);

  // Debounced autosave
  useEffect(() => {
    if (!restored) return;
    const timer = setTimeout(() => safeStorage.set(key, JSON.stringify(doc)), 450);
    return () => clearTimeout(timer);
  }, [doc, key, restored]);

  // Lazy payment QR render only when link is provided
  useEffect(() => {
    const val = doc.paymentLink?.trim();
    if (!val) {
      Promise.resolve().then(() => setQrUrl(""));
      return;
    }
    let active = true;
    import("../../lib/receiptdesk/qr").then(({ renderPaymentQrDataUrl }) =>
      renderPaymentQrDataUrl(val).then((url) => {
        if (active) setQrUrl(url);
      }),
    );
    return () => {
      active = false;
    };
  }, [doc.paymentLink]);

  const set = (patch: Partial<Doc>) => setDoc((d) => ({ ...d, ...patch }));
  const setLine = (i: number, patch: Partial<LineInput>) =>
    setDoc((d) => ({ ...d, lines: d.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));

  const t = totals(doc);
  const m = (n: number) => money(n, doc.currency);
  const words = Number.isFinite(t.total) ? amountInWords(t.total, doc.currency) : "";
  const quoteExpiry = quote ? quoteExpiryStatus(doc, today()) : "none";
  const poStatus = po ? poDeliveryStatus(doc) : null;

  const handleSaveToHistory = async () => {
    const rec: SavedRecord = {
      id: makeId(`${doc.kind}:${doc.number}`),
      kind: doc.kind,
      number: doc.number || `${k.prefix}0001`,
      date: doc.date,
      client: doc.to,
      status: doc.status || "draft",
      total: t.total,
      paid: t.paid,
      balance: t.balance,
      updatedAt: new Date().toISOString(),
      doc,
    };
    const next = [rec, ...history.filter((h) => !(h.kind === rec.kind && h.number === rec.number))];
    setHistory(next);
    await saveHistory(next);
    setMessage({ error: false, text: `Saved ${rec.number} to local document history.` });
  }

  function startNew() {
    const nextNum = nextDocNumber(
      k.prefix,
      history.filter((h) => h.kind === kind).map((h) => h.number),
    );
    const fresh = newDoc(kind, today());
    fresh.number = nextNum;
    if (profile.fromText) {
      fresh.from = [profile.fromText, profile.ntnStrn, profile.bankDetails].filter(Boolean).join("\n");
    }
    setDoc(fresh);
    setMessage({ error: false, text: `Started new ${k.title} ${nextNum}.` });
  }

  async function handleDownloadPdf() {
    if (t.error) {
      setMessage({ error: true, text: t.error });
      return;
    }
    if (po && !doc.to.trim()) {
      setMessage({ error: true, text: "Enter vendor details before exporting a Purchase Order PDF." });
      return;
    }
    setPdfBusy(true);
    setMessage(null);
    try {
      const { generateDocumentPdf } = await import("../../lib/receiptdesk/pdf");
      const bytes = await generateDocumentPdf(doc, {
        logoDataUrl: profile.logoDataUrl || undefined,
        signatureDataUrl: profile.signatureDataUrl || undefined,
        qrPngDataUrl: qrUrl || undefined,
      });
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
      downloadBlob(blob, `${doc.number || kind}.pdf`);
    } catch (err) {
      setMessage({ error: true, text: err instanceof Error ? err.message : "Could not generate PDF." });
    } finally {
      setPdfBusy(false);
    }
  }

  function convertQuotationToInvoice() {
    const existingInvNums = history.filter((h) => h.kind === "invoice").map((h) => h.number);
    const inv = quoteToInvoice(doc, existingInvNums, today());
    safeStorage.set("invoice-and-billing:draft:invoice", JSON.stringify(inv));
    setMessage({
      error: false,
      text: `Converted ${doc.number} to Invoice ${inv.number}. Open the Invoice page (/) to view and export it.`,
    });
  }

  function applyRentReceiptPreset() {
    const now = today();
    set({
      simpleMode: true,
      paymentMethod: "Bank Transfer",
      paid: doc.paid || "65000",
      to: doc.to || "Tenant Name\nUnit / House No.",
      from: doc.from || "Landlord Name\nProperty Address",
      notes: `Monthly rent receipt for ${now.slice(0, 7)} — Property address & unit verified.`,
    });
  }

  async function importJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setDoc(parseDoc(await file.text(), kind));
      setMessage({ error: false, text: `Loaded ${file.name}.` });
    } catch (err) {
      setMessage({ error: true, text: (err as Error).message });
    }
  }

  const labelTitle = rtl ? (kind === "invoice" ? "انوائس / Invoice" : `${k.title}`) : grnPrint ? "Goods Received Note (GRN)" : k.title;

  return (
    <div className="mb-stack">
      <div className="mb-bar">
        <div className="mb-row">
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => setDrawer(drawer === "history" ? null : "history")}>
            History ({history.length})
          </button>
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => setDrawer(drawer === "profile" ? null : "profile")}>
            Business Profile
          </button>
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => setDrawer(drawer === "catalogue" ? null : "catalogue")}>
            Clients &amp; Items
          </button>
          {(receipt || payslip) && (
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => setDrawer(drawer === "batch" ? null : "batch")}>
              Batch CSV → ZIP
            </button>
          )}
        </div>
        <div className="mb-row">
          <select
            aria-label="Document template"
            value={doc.template || "classic"}
            onChange={(e) => set({ template: e.target.value as TemplateStyle })}
          >
            <option value="classic">Classic layout</option>
            <option value="modern">Modern accent</option>
            <option value="compact">Compact layout</option>
          </select>
          <select
            aria-label="Paper format"
            value={doc.paperSize || "A4"}
            onChange={(e) => set({ paperSize: e.target.value as PageFormat })}
          >
            <option value="A4">A4</option>
            <option value="Letter">US Letter</option>
            {receipt && <option value="A5">A5 Slip</option>}
            {receipt && <option value="Thermal80">80mm Thermal</option>}
          </select>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={rtl} onChange={(e) => set({ rtlLabels: e.target.checked })} />
            <span>Urdu/EN</span>
          </label>
        </div>
      </div>

      {drawer && (
        <Suspense fallback={<p className="tk-muted">Loading panel…</p>}>
          <LazyExtrasDrawer
            tab={drawer}
            kind={kind}
            doc={doc}
            profile={profile}
            history={history}
            clients={clients}
            items={items}
            onSaveProfile={(next) => {
              setProfile(next);
              void saveProfile(next);
            }}
            onApplyProfileToDoc={(p) =>
              set({ from: [p.fromText, p.ntnStrn, p.bankDetails].filter(Boolean).join("\n") })
            }
            onLoadDoc={(loaded) => {
              setDoc({ ...loaded, kind });
              setDrawer(null);
            }}
            onDeleteRecord={(id) => {
              const next = history.filter((r) => r.id !== id);
              setHistory(next);
              void saveHistory(next);
            }}
            onUpdateStatus={(id, status) => {
              const next = history.map((r) => (r.id === id ? { ...r, status } : r));
              setHistory(next);
              void saveHistory(next);
            }}
            onAddClient={(name, details) => {
              const next = [...clients, { id: String(Date.now()), name, details }];
              setClients(next);
              saveClients(next);
            }}
            onDeleteClient={(id) => {
              const next = clients.filter((c) => c.id !== id);
              setClients(next);
              saveClients(next);
            }}
            onPickClient={(details) => set({ to: details })}
            onAddItem={(description, price, tax, sku, unit) => {
              const next = [...items, { id: String(Date.now()), description, price, tax, sku, unit }];
              setItems(next);
              saveItems(next);
            }}
            onDeleteItem={(id) => {
              const next = items.filter((it) => it.id !== id);
              setItems(next);
              saveItems(next);
            }}
            onInsertItem={(it) =>
              set({
                lines: [
                  ...doc.lines,
                  { ...emptyLine(), description: it.description, price: it.price, tax: it.tax, sku: it.sku || "", unit: it.unit || "" },
                ],
              })
            }
            onClose={() => setDrawer(null)}
          />
        </Suspense>
      )}

      {quote && quoteExpiry === "expired" && (
        <p className="mb-banner-warn" role="status">
          Validity date ({doc.date2}) has passed — this quotation is marked expired.
        </p>
      )}
      {payslip && t.negativeNetWarning && (
        <p className="mb-banner-warn" role="status">
          Warning: Total deductions exceed total earnings, resulting in negative net pay.
        </p>
      )}
      {po && poStatus?.overReceived && (
        <p className="mb-banner-warn" role="status">
          Warning: Received quantity exceeds ordered quantity on one or more PO lines.
        </p>
      )}

      <div className="tk-fields">
        <Field label={`${k.title} number`}>
          <input value={doc.number} onChange={(e) => set({ number: e.target.value })} />
        </Field>
        <Field label="Date">
          <input
            type="date"
            value={doc.date}
            onChange={(e) => {
              const nextDate = e.target.value;
              const autoDate2 = doc.paymentTerms ? dueDateFromTerms(nextDate, doc.paymentTerms) : doc.date2;
              set({ date: nextDate, date2: autoDate2 || doc.date2 });
            }}
          />
        </Field>
        {(kind === "invoice" || quote) && (
          <Field label={quote ? "Validity terms" : "Payment terms"}>
            <select
              value={doc.paymentTerms || ""}
              onChange={(e) => {
                const terms = e.target.value;
                set({
                  paymentTerms: terms,
                  date2: dueDateFromTerms(doc.date, terms) || doc.date2,
                });
              }}
            >
              <option value="">Custom date</option>
              {kind === "invoice" && <option value="receipt">Due on receipt</option>}
              {kind === "invoice" && <option value="net7">Net 7 days</option>}
              <option value={quote ? "valid15" : "net15"}>{quote ? "Valid 15 days" : "Net 15 days"}</option>
              <option value={quote ? "valid30" : "net30"}>{quote ? "Valid 30 days" : "Net 30 days"}</option>
              {kind === "invoice" && <option value="net45">Net 45 days</option>}
            </select>
          </Field>
        )}
        {k.date2 && !receipt && (
          <Field label={k.date2}>
            <input
              type={k.date2Type}
              value={doc.date2}
              placeholder={payslip ? "e.g. November 2026" : undefined}
              onChange={(e) => set({ date2: e.target.value })}
            />
          </Field>
        )}
        {receipt && (
          <>
            <Field label="Payment method">
              <select
                value={doc.paymentMethod || "Bank Transfer"}
                onChange={(e) => set({ paymentMethod: e.target.value, date2: e.target.value })}
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="JazzCash / Easypaisa">JazzCash / Easypaisa</option>
                <option value="Card">Card</option>
              </select>
            </Field>
            <Field label="Reference / Txn ID">
              <input value={doc.paymentRef || ""} placeholder="Cheque # / TID" onChange={(e) => set({ paymentRef: e.target.value })} />
            </Field>
            <Field label="Invoice number (optional)">
              <input value={doc.linkedInvoice || ""} placeholder="INV-0001" onChange={(e) => set({ linkedInvoice: e.target.value })} />
            </Field>
          </>
        )}
        <Field label="Currency" hint="e.g. PKR, USD, GBP, AED">
          <input value={doc.currency} onChange={(e) => set({ currency: e.target.value })} />
        </Field>
      </div>

      {receipt && (
        <div className="mb-row">
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600 }}>
            <input type="checkbox" checked={doc.simpleMode === true} onChange={(e) => set({ simpleMode: e.target.checked })} />
            <span>Simple receipt mode (single &ldquo;amount received for&rdquo; without item table)</span>
          </label>
          <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={applyRentReceiptPreset}>
            Load Rent Receipt Preset
          </button>
        </div>
      )}

      {payslip && (
        <div className="tk-fields">
          <Field label="Employee ID">
            <input value={doc.employeeId || ""} onChange={(e) => set({ employeeId: e.target.value })} />
          </Field>
          <Field label="Designation">
            <input value={doc.designation || ""} onChange={(e) => set({ designation: e.target.value })} />
          </Field>
          <Field label="Department">
            <input value={doc.department || ""} onChange={(e) => set({ department: e.target.value })} />
          </Field>
          <Field label="Working days in month">
            <input type="number" min={1} max={31} value={doc.workingDays || "26"} onChange={(e) => set({ workingDays: e.target.value })} />
          </Field>
          <Field label="Paid days (pro-rata earnings)">
            <input type="number" min={0} max={31} step="any" value={doc.paidDays || "26"} onChange={(e) => set({ paidDays: e.target.value })} />
          </Field>
          <Field label="Employee Bank / CNIC (optional)">
            <input value={doc.empBank || ""} onChange={(e) => set({ empBank: e.target.value })} />
          </Field>
        </div>
      )}

      {payslip && (
        <p className="tk-muted">
          For Pakistan statutory salary tax and EOBI/PF calculations, use{" "}
          <a href="https://pk-tax.netlify.app/" target="_blank" rel="noopener noreferrer">
            PK Tax
          </a>{" "}
          or{" "}
          <a href="https://pkeveryday.netlify.app/payslip-with-eobi-and-pf/" target="_blank" rel="noopener noreferrer">
            PK Everyday Statutory Payslip
          </a>
          .
        </p>
      )}

      <div className="tk-fields">
        <Field label={`${k.from} (name, address, contact)`}>
          <textarea rows={3} value={doc.from} onChange={(e) => set({ from: e.target.value })} />
        </Field>
        <Field label={`${k.to} (name, address, contact)`}>
          <textarea
            dir="auto"
            rows={3}
            value={doc.to}
            onChange={(e) => set({ to: e.target.value })}
          />
        </Field>
        {po && (
          <Field label="Ship to (if different from buyer)">
            <textarea rows={3} value={doc.shipTo || ""} onChange={(e) => set({ shipTo: e.target.value })} />
          </Field>
        )}
      </div>

      {po && (
        <div className="tk-fields">
          <Field label="Delivery terms">
            <input value={doc.deliveryTerms || ""} placeholder="FOB / Ex-Works / Within 7 days" onChange={(e) => set({ deliveryTerms: e.target.value })} />
          </Field>
          <Field label="Requested by">
            <input value={doc.requestedBy || ""} onChange={(e) => set({ requestedBy: e.target.value })} />
          </Field>
          <Field label="Approved by">
            <input value={doc.approvedBy || ""} onChange={(e) => set({ approvedBy: e.target.value })} />
          </Field>
        </div>
      )}

      {(!receipt || !doc.simpleMode) && (
        <>
          <h3>{payslip ? "Earnings & deductions" : "Line items"}</h3>
          {doc.lines.map((l, i) => (
            <div className="mb-line" key={i}>
              <div className="tk-fields">
                <Field label={payslip ? `Component ${i + 1}` : `Item ${i + 1} description`}>
                  <input dir="auto" value={l.description} onChange={(e) => setLine(i, { description: e.target.value })} />
                </Field>
                {po && (
                  <>
                    <Field label="SKU / Part #">
                      <input value={l.sku || ""} onChange={(e) => setLine(i, { sku: e.target.value })} />
                    </Field>
                    <Field label="Unit">
                      <input value={l.unit || ""} placeholder="pcs / kg" onChange={(e) => setLine(i, { unit: e.target.value })} />
                    </Field>
                  </>
                )}
                {payslip ? (
                  <>
                    <Field label="Amount">
                      <input type="number" min={0} step="any" value={l.price} onChange={(e) => setLine(i, { price: e.target.value })} />
                    </Field>
                    <Field label="Type">
                      <select value={l.deduction ? "d" : "e"} onChange={(e) => setLine(i, { deduction: e.target.value === "d" })}>
                        <option value="e">Earning</option>
                        <option value="d">Deduction</option>
                      </select>
                    </Field>
                  </>
                ) : (
                  <>
                    <Field label="Qty">
                      <input type="number" step="any" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} />
                    </Field>
                    <Field label="Unit price">
                      <input type="number" step="any" value={l.price} onChange={(e) => setLine(i, { price: e.target.value })} />
                    </Field>
                    <Field label="Discount" unit="%">
                      <input type="number" min={0} max={100} step="any" value={l.discount} onChange={(e) => setLine(i, { discount: e.target.value })} />
                    </Field>
                    <Field label="Tax" unit="%">
                      <input type="number" min={0} step="any" value={l.tax} onChange={(e) => setLine(i, { tax: e.target.value })} />
                    </Field>
                    {po && (
                      <Field label="Received qty">
                        <input type="number" min={0} step="any" value={l.received || ""} onChange={(e) => setLine(i, { received: e.target.value })} />
                      </Field>
                    )}
                  </>
                )}
              </div>
              <div className="mb-row" style={{ justifyContent: "space-between", marginTop: 8 }}>
                <div className="mb-row">
                  <span className="tk-muted">Line total: {m(t.lines[i]?.total ?? 0)}</span>
                  {!payslip && (
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12 }}>
                      <input type="checkbox" checked={l.credit === true} onChange={(e) => setLine(i, { credit: e.target.checked })} />
                      <span>Credit line (-)</span>
                    </label>
                  )}
                </div>
                <button
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  type="button"
                  onClick={() => set({ lines: doc.lines.filter((_, j) => j !== i) })}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="mb-row">
            <button className="tk-btn tk-btn-ghost tk-btn-sm" type="button" onClick={() => set({ lines: [...doc.lines, emptyLine()] })}>
              + Add {payslip ? "earning" : "item"}
            </button>
            {payslip && (
              <>
                <button
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  type="button"
                  onClick={() => set({ lines: [...doc.lines, { ...emptyLine(), deduction: true }] })}
                >
                  + Add deduction
                </button>
                <button
                  className="tk-btn tk-btn-ghost tk-btn-sm"
                  type="button"
                  onClick={() =>
                    set({
                      lines: [
                        ...doc.lines,
                        { ...emptyLine(), description: "Conveyance / Medical allowance" },
                        { ...emptyLine(), description: "Provident Fund / EOBI", deduction: true },
                      ],
                    })
                  }
                >
                  + Common PK presets
                </button>
              </>
            )}
          </div>
        </>
      )}

      <div className="tk-fields">
        {!payslip && !doc.simpleMode && (
          <>
            <Field label="Document discount type">
              <select
                value={doc.docDiscountType || "percent"}
                onChange={(e) => set({ docDiscountType: e.target.value as "percent" | "amount" })}
              >
                <option value="percent">% off total</option>
                <option value="amount">Fixed amount off</option>
              </select>
            </Field>
            <Field label={doc.docDiscountType === "amount" ? "Document discount amount" : "Document discount %"}>
              <input type="number" min={0} step="any" value={doc.docDiscount || ""} onChange={(e) => set({ docDiscount: e.target.value })} />
            </Field>
            <Field label="Shipping / other charges">
              <input type="number" min={0} step="any" value={doc.shipping} onChange={(e) => set({ shipping: e.target.value })} />
            </Field>
          </>
        )}
        {k.paid && (
          <Field label={receipt ? "Amount received" : "Amount paid"}>
            <input type="number" min={0} step="any" value={doc.paid} onChange={(e) => set({ paid: e.target.value })} />
          </Field>
        )}
        <Field label="Payment QR link or Raast IBAN (optional)">
          <input value={doc.paymentLink || ""} placeholder="https://… or PK12MEZN…" onChange={(e) => set({ paymentLink: e.target.value })} />
        </Field>
        <Field label={receipt && doc.simpleMode ? "Received for / Notes" : "Notes & terms"}>
          <textarea rows={2} value={doc.notes} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
      </div>

      {t.error && <p className="tk-error" role="alert">{t.error}</p>}
      {message && <p className={message.error ? "tk-error" : "mb-banner-ok"} role="status">{message.text}</p>}

      <div className="mb-row">
        <button className="tk-btn tk-btn-primary" type="button" onClick={handleDownloadPdf} disabled={!!t.error || pdfBusy}>
          {pdfBusy ? "Building PDF…" : "Download PDF"}
        </button>
        <button className="tk-btn tk-btn-dark" type="button" onClick={() => window.print()} disabled={!!t.error}>
          Print Preview
        </button>
        <button className="tk-btn tk-btn-ghost" type="button" onClick={handleSaveToHistory}>
          Save to History
        </button>
        {quote && (
          <button className="tk-btn tk-btn-ghost" type="button" onClick={convertQuotationToInvoice}>
            Convert to Invoice
          </button>
        )}
        {po && (
          <button className="tk-btn tk-btn-ghost" type="button" onClick={() => setGrnPrint(!grnPrint)}>
            {grnPrint ? "Show PO Header" : "GRN Mode"}
          </button>
        )}
        <button
          className="tk-btn tk-btn-ghost"
          type="button"
          onClick={() => downloadText(JSON.stringify(doc, null, 2), `${doc.number || kind}.json`, "application/json")}
        >
          Export JSON
        </button>
        <button className="tk-btn tk-btn-ghost" type="button" onClick={() => fileInput.current?.click()}>
          Import JSON
        </button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importJson} />
        <button className="tk-btn tk-btn-ghost" type="button" onClick={startNew}>
          New
        </button>
      </div>

      <section
        className={`ib-doc is-${doc.template || "classic"}${doc.paperSize === "Thermal80" ? " is-thermal" : doc.paperSize === "A5" ? " is-a5" : ""}`}
        aria-label={`${k.title} preview`}
      >
        <div className="ib-head">
          <div>
            {profile.logoDataUrl && <img className="ib-logo" src={profile.logoDataUrl} alt="Business logo" />}
            <h2>{labelTitle}</h2>
          </div>
          <div>
            <div><strong>No.</strong> {doc.number}</div>
            {doc.date && <div><strong>Date</strong> {doc.date}</div>}
            {k.date2 && doc.date2 && <div><strong>{k.date2}</strong> {doc.date2}</div>}
            {receipt && doc.linkedInvoice && <div><strong>Invoice Ref</strong> {doc.linkedInvoice}</div>}
            {receipt && doc.paymentRef && <div><strong>Txn Ref</strong> {doc.paymentRef}</div>}
            {po && poStatus && <div><strong>PO Status</strong> {poStatus.status}</div>}
          </div>
        </div>

        <div className="ib-parties">
          <div className="ib-party">
            <strong>{rtl ? `${k.from} / من جانب` : k.from}</strong>
            <br />
            {doc.from}
          </div>
          <div className="ib-party">
            <strong>{rtl ? `${k.to} / بنام` : k.to}</strong>
            <br />
            {doc.to}
            {payslip && (doc.employeeId || doc.designation) && (
              <div style={{ marginTop: 4 }}>
                {[doc.employeeId && `ID: ${doc.employeeId}`, doc.designation, doc.department].filter(Boolean).join(" · ")}
              </div>
            )}
          </div>
          {po && doc.shipTo && (
            <div className="ib-party">
              <strong>Ship to</strong>
              <br />
              {doc.shipTo}
            </div>
          )}
        </div>

        {payslip ? (
          <table>
            <thead>
              <tr>
                <th>Component</th>
                <th>Earnings</th>
                <th>Deductions</th>
              </tr>
            </thead>
            <tbody>
              {doc.lines.map((l, i) => (
                <tr key={i}>
                  <td>{l.description}</td>
                  <td>{l.deduction ? "" : m(t.lines[i]?.total ?? 0)}</td>
                  <td>{l.deduction ? m(t.lines[i]?.total ?? 0) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : receipt && doc.simpleMode ? (
          <p className="ib-words">
            <strong>Received with thanks:</strong> {m(t.total)} — {doc.notes || "Payment settled"}
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Description</th>
                {po && <th>SKU</th>}
                <th>Qty</th>
                {po && <th>Recvd</th>}
                <th>Rate</th>
                <th>Disc</th>
                <th>Tax</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {doc.lines.map((l, i) => (
                <tr key={i}>
                  <td>{l.description}</td>
                  {po && <td>{l.sku || ""}</td>}
                  <td>{l.quantity}{l.unit ? ` ${l.unit}` : ""}</td>
                  {po && <td>{l.received || "0"}</td>}
                  <td>{m(Number(l.price) || 0)}</td>
                  <td>{l.discount ? `${l.discount}%` : ""}</td>
                  <td>{l.tax ? `${l.tax}%` : ""}</td>
                  <td>{m(t.lines[i]?.total ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="ib-bottom">
          {qrUrl && <img src={qrUrl} alt="Payment QR code" width={88} height={88} />}
          <div className="ib-sum">
            {payslip ? (
              <>
                <div><span>Total earnings</span><span>{m(t.earnings)}</span></div>
                <div><span>Total deductions</span><span>{m(t.deductions)}</span></div>
                <div className="ib-grand"><span>Net pay</span><span>{m(t.total)}</span></div>
              </>
            ) : (
              <>
                <div><span>Subtotal</span><span>{m(t.subtotal)}</span></div>
                {t.discount > 0 && <div><span>Line discount</span><span>−{m(t.discount)}</span></div>}
                {t.docDiscountAmount > 0 && <div><span>Doc discount</span><span>−{m(t.docDiscountAmount)}</span></div>}
                {t.taxSummary.map((tg) => (
                  <div key={tg.rate}>
                    <span>Tax ({tg.rate}% on {m(tg.taxable)})</span>
                    <span>{m(tg.tax)}</span>
                  </div>
                ))}
                {t.shipping > 0 && <div><span>Shipping</span><span>{m(t.shipping)}</span></div>}
                <div className="ib-grand"><span>{rtl ? "کل رقم / Total" : "Total"}</span><span>{m(t.total)}</span></div>
                {k.paid && t.paid > 0 && (
                  <>
                    <div><span>Paid</span><span>{m(t.paid)}</span></div>
                    {t.changeOrAdvance > 0 ? (
                      <div className="ib-grand"><span>Change / Advance</span><span>{m(t.changeOrAdvance)}</span></div>
                    ) : (
                      <div className="ib-grand"><span>Balance due</span><span>{m(t.balance)}</span></div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {words && (
          <div className="ib-words">
            <strong>Amount in words:</strong> {words}
          </div>
        )}
        {doc.notes && <div className="ib-notes">{doc.notes}</div>}
        {(profile.signatureDataUrl || quote || po) && (
          <div className="ib-sign">
            {profile.signatureDataUrl && <img src={profile.signatureDataUrl} alt="Authorized signature" style={{ maxHeight: 44 }} />}
            {(quote || po) && (
              <div style={{ borderTop: "1px solid var(--ib-ink)", paddingTop: 4, minWidth: 160, fontSize: 12 }}>
                {quote ? "Customer Acceptance & Signature" : `Approved by ${doc.approvedBy || "__________"}`}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
