"use client";

import { useState, type ChangeEvent } from "react";
import { downloadBlob, downloadText, toCsv, zipBlobs } from "#shared/core";
import { Field } from "#shared/ui";
import { KINDS, emptyLine, money, newDoc, nextDocNumber, type Doc, type Kind } from "../../lib/receiptdesk/doc";
import {
  downscaleImageFile,
  type BusinessProfile,
  type SavedClient,
  type SavedItem,
  type SavedRecord,
} from "../../lib/receiptdesk/storage";

type Props = {
  tab: "history" | "profile" | "catalogue" | "batch";
  kind: Kind;
  doc: Doc;
  profile: BusinessProfile;
  history: SavedRecord[];
  clients: SavedClient[];
  items: SavedItem[];
  onSaveProfile: (next: BusinessProfile) => void;
  onApplyProfileToDoc: (profile: BusinessProfile) => void;
  onLoadDoc: (loaded: Doc) => void;
  onDeleteRecord: (id: string) => void;
  onUpdateStatus: (id: string, status: string) => void;
  onAddClient: (name: string, details: string) => void;
  onDeleteClient: (id: string) => void;
  onPickClient: (details: string) => void;
  onAddItem: (description: string, price: string, tax: string, sku?: string, unit?: string) => void;
  onDeleteItem: (id: string) => void;
  onInsertItem: (item: SavedItem) => void;
  onClose: () => void;
};

export default function DocExtrasDrawer({
  tab,
  kind,
  doc,
  profile,
  history,
  clients,
  items,
  onSaveProfile,
  onApplyProfileToDoc,
  onLoadDoc,
  onDeleteRecord,
  onUpdateStatus,
  onAddClient,
  onDeleteClient,
  onPickClient,
  onAddItem,
  onDeleteItem,
  onInsertItem,
  onClose,
}: Props) {
  const [search, setSearch] = useState("");
  const [localProfile, setLocalProfile] = useState<BusinessProfile>(profile);
  const [clientName, setClientName] = useState("");
  const [clientDetails, setClientDetails] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemTax, setItemTax] = useState("");
  const [batchCsv, setBatchCsv] = useState(
    kind === "payslip"
      ? "Employee Name,Designation,Basic Salary,Allowance,Income Tax,Pay Period\nAyesha Khan,Engineer,120000,15000,6500,November 2026\nBilal Ahmed,Designer,95000,10000,3200,November 2026"
      : "Payer Name,Description,Amount,Method,Date\nFlat 2B Tenant,November Rent,65000,Bank Transfer,2026-11-05\nFlat 3A Tenant,November Rent,70000,Cash,2026-11-06",
  );
  const [batchMsg, setBatchMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = history.filter((rec) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      rec.number.toLowerCase().includes(q) ||
      rec.client.toLowerCase().includes(q) ||
      rec.kind.toLowerCase().includes(q)
    );
  });

  async function handleLogoChange(e: ChangeEvent<HTMLInputElement>, target: "logoDataUrl" | "signatureDataUrl") {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const dataUrl = await downscaleImageFile(file);
    const next = { ...localProfile, [target]: dataUrl };
    setLocalProfile(next);
    onSaveProfile(next);
  }

  function exportRegisterCsv() {
    const csv = toCsv([
      ["Type", "Number", "Date", "Client/Party", "Status", "Total", "Paid", "Balance"],
      ...history.map((r) => [
        KINDS[r.kind].title,
        r.number,
        r.date,
        r.client.replace(/\n+/g, ", "),
        r.status,
        r.total,
        r.paid,
        r.balance,
      ]),
    ]);
    downloadText(csv, `${kind}-register.csv`, "text/csv");
  }

  async function handleBatchZip() {
    setBusy(true);
    setBatchMsg("");
    try {
      const lines = batchCsv
        .split(/\r?\n/)
        .map((r) => r.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setBatchMsg("Provide a header row and at least one data row.");
        setBusy(false);
        return;
      }
      const { generateDocumentPdf } = await import("../../lib/receiptdesk/pdf");
      const entries: Array<{ name: string; blob: Blob }> = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (!cols[0]) continue;
        const base = newDoc(kind, doc.date);
        base.from = profile.fromText || doc.from;
        base.currency = doc.currency;
        base.number = `${KINDS[kind].prefix}B${String(i).padStart(3, "0")}`;
        if (kind === "payslip") {
          base.to = `${cols[0]}${cols[1] ? `\n${cols[1]}` : ""}`;
          base.date2 = cols[5] || doc.date2;
          base.lines = [
            { ...emptyLine(), description: "Basic salary", price: cols[2] || "0" },
            ...(cols[3] ? [{ ...emptyLine(), description: "Allowances", price: cols[3] }] : []),
            ...(cols[4] ? [{ ...emptyLine(), description: "Deductions / Tax", price: cols[4], deduction: true }] : []),
          ];
        } else {
          base.to = cols[0];
          base.simpleMode = true;
          base.paymentMethod = cols[3] || "Bank Transfer";
          base.date = cols[4] || doc.date;
          base.paid = cols[2] || "0";
          base.notes = cols[1] || "";
        }
        const bytes = await generateDocumentPdf(base, {
          logoDataUrl: profile.logoDataUrl || undefined,
          signatureDataUrl: profile.signatureDataUrl || undefined,
        });
        entries.push({
          name: `${base.number}-${cols[0].replace(/[^a-z0-9-_]+/gi, "_")}.pdf`,
          blob: new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
        });
      }
      const zipBlob = await zipBlobs(entries);
      downloadBlob(zipBlob, `${kind}-batch.zip`);
      setBatchMsg(`Generated ${entries.length} PDF(s) in ${kind}-batch.zip.`);
    } catch (err) {
      setBatchMsg(err instanceof Error ? err.message : "Batch generation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-drawer" role="region" aria-label="Workspace manager">
      <div className="mb-bar">
        <strong>
          {tab === "history"
            ? "Saved Documents History"
            : tab === "profile"
              ? "Business Profile (reused across documents)"
              : tab === "catalogue"
                ? "Clients & Item Catalogue"
                : "Batch CSV Generator (ZIP of PDFs)"}
        </strong>
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={onClose}>
          Close
        </button>
      </div>

      {tab === "profile" && (
        <div className="mb-stack">
          <div className="tk-fields">
            <Field label="Business name & address">
              <textarea
                rows={3}
                value={localProfile.fromText}
                onChange={(e) => setLocalProfile({ ...localProfile, fromText: e.target.value })}
              />
            </Field>
            <Field label="NTN / STRN / Tax ID">
              <input
                value={localProfile.ntnStrn}
                placeholder="e.g. NTN 1234567-8"
                onChange={(e) => setLocalProfile({ ...localProfile, ntnStrn: e.target.value })}
              />
            </Field>
            <Field label="Bank details / IBAN / Raast">
              <textarea
                rows={2}
                value={localProfile.bankDetails}
                placeholder="Bank, IBAN, account title"
                onChange={(e) => setLocalProfile({ ...localProfile, bankDetails: e.target.value })}
              />
            </Field>
          </div>
          <div className="mb-row">
            <label className="tk-btn tk-btn-ghost tk-btn-sm">
              Upload logo (auto-downscaled ≤300 KB)
              <input type="file" accept="image/*" hidden onChange={(e) => handleLogoChange(e, "logoDataUrl")} />
            </label>
            <label className="tk-btn tk-btn-ghost tk-btn-sm">
              Upload signature image
              <input type="file" accept="image/*" hidden onChange={(e) => handleLogoChange(e, "signatureDataUrl")} />
            </label>
            <button
              type="button"
              className="tk-btn tk-btn-primary tk-btn-sm"
              onClick={() => {
                onSaveProfile(localProfile);
                onApplyProfileToDoc(localProfile);
              }}
            >
              Save &amp; apply to current document
            </button>
          </div>
        </div>
      )}

      {tab === "history" && (
        <div className="mb-stack">
          <div className="mb-row">
            <input
              type="search"
              placeholder="Search number, party, or kind…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: "1 1 200px" }}
            />
            <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={exportRegisterCsv}>
              Export Register CSV
            </button>
          </div>

          {filtered.length === 0 ? (
            <p className="tk-muted">No saved documents yet. Use &ldquo;Save to History&rdquo; on any document.</p>
          ) : (
            <div className="mb-stack">
              {filtered.map((rec) => (
                <div key={rec.id} className="mb-line">
                  <div className="mb-row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <strong>{rec.number}</strong> · {KINDS[rec.kind].title} · {rec.date || "No date"} ·{" "}
                      {money(rec.total, rec.doc.currency)} ({rec.client.split("\n")[0] || "Unnamed"})
                    </div>
                    <div className="mb-row">
                      <select
                        aria-label={`Status for ${rec.number}`}
                        value={rec.status}
                        onChange={(e) => onUpdateStatus(rec.id, e.target.value)}
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                        <option value="overdue">Overdue</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onLoadDoc(rec.doc)}>
                        Open
                      </button>
                      <button
                        type="button"
                        className="tk-btn tk-btn-ghost tk-btn-sm"
                        onClick={() => {
                          const nextNum = nextDocNumber(
                            KINDS[rec.kind].prefix,
                            history.filter((h) => h.kind === rec.kind).map((h) => h.number),
                          );
                          onLoadDoc({ ...rec.doc, number: nextNum, status: "draft" });
                        }}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="tk-btn tk-btn-ghost tk-btn-sm"
                        onClick={() => onDeleteRecord(rec.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "catalogue" && (
        <div className="mb-stack">
          <div className="tk-fields">
            <Field label="Client / Vendor name">
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} />
            </Field>
            <Field label="Full contact block">
              <input value={clientDetails} onChange={(e) => setClientDetails(e.target.value)} />
            </Field>
          </div>
          <div className="mb-row">
            <button
              type="button"
              className="tk-btn tk-btn-ghost tk-btn-sm"
              onClick={() => {
                if (!clientName.trim()) return;
                onAddClient(clientName.trim(), clientDetails.trim() || clientName.trim());
                setClientName("");
                setClientDetails("");
              }}
            >
              + Save party
            </button>
            {clients.map((c) => (
              <span key={c.id} className="mb-row">
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onPickClient(c.details)}>
                  Use {c.name}
                </button>
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onDeleteClient(c.id)} aria-label={`Remove ${c.name}`}>
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="tk-fields">
            <Field label="Saved item description">
              <input value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} />
            </Field>
            <Field label="Unit price">
              <input type="number" min={0} step="any" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} />
            </Field>
            <Field label="Tax %">
              <input type="number" min={0} step="any" value={itemTax} onChange={(e) => setItemTax(e.target.value)} />
            </Field>
          </div>
          <div className="mb-row">
            <button
              type="button"
              className="tk-btn tk-btn-ghost tk-btn-sm"
              onClick={() => {
                if (!itemDesc.trim()) return;
                onAddItem(itemDesc.trim(), itemPrice || "0", itemTax || "");
                setItemDesc("");
                setItemPrice("");
                setItemTax("");
              }}
            >
              + Save item
            </button>
            {items.map((it) => (
              <span key={it.id} className="mb-row">
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onInsertItem(it)}>
                  + {it.description} ({it.price})
                </button>
                <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => onDeleteItem(it.id)} aria-label={`Remove ${it.description}`}>
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {tab === "batch" && (
        <div className="mb-stack">
          <Field label="Paste CSV rows (header + 1 document per row)">
            <textarea rows={6} value={batchCsv} onChange={(e) => setBatchCsv(e.target.value)} />
          </Field>
          <div className="mb-row">
            <button type="button" className="tk-btn tk-btn-primary tk-btn-sm" onClick={handleBatchZip} disabled={busy}>
              {busy ? "Generating ZIP…" : "Generate Batch PDF ZIP"}
            </button>
            {batchMsg && <span className="tk-muted">{batchMsg}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
