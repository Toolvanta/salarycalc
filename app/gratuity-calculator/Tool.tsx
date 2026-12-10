"use client";

import { formatNumber as f, valid } from "#shared/core";
import { DataTable, Field, PrintButton, Results, ShareLinkButton, useUrlState } from "#shared/ui";
import { gratuityTiered, serviceDuration } from "../../lib/salarylab/pay";
import { GRATUITY_PRESETS, type GratuityPresetId, type GratuityRule } from "../../lib/salarylab/presets";

const DEFAULTS = {
  preset: "pk",
  inputMode: "dates",
  joinDate: "2020-01-01",
  leaveDate: "2026-07-15",
  years: "6",
  months: "6",
  days: "14",
  lastBasic: "60000",
  separation: "termination",
  dailyMethod: "divide_30",
  tier1Days: "30",
  tier2Days: "30",
  rounding: "over6months",
  capMonths: "0",
  capFixed: "0",
  minYears: "1",
};

function numVal(raw: string): number {
  const s = raw.trim();
  return s === "" ? NaN : Number(s);
}

export function Tool() {
  const [params, update] = useUrlState(DEFAULTS);

  const presetId = (["pk", "uae", "in", "ksa", "custom"].includes(params.preset) ? params.preset : "pk") as GratuityPresetId;
  const presetMeta = GRATUITY_PRESETS[presetId];
  const lastBasic = numVal(params.lastBasic);
  const separation = params.separation === "resignation" ? "resignation" : "termination";

  const dateDur = params.inputMode === "dates" ? serviceDuration(params.joinDate, params.leaveDate) : null;
  const years = params.inputMode === "dates" ? (dateDur?.years ?? NaN) : numVal(params.years);
  const months = params.inputMode === "dates" ? (dateDur?.months ?? NaN) : numVal(params.months);
  const days = params.inputMode === "dates" ? (dateDur?.days ?? 0) : params.days.trim() === "" ? 0 : numVal(params.days);

  const tier1Days = numVal(params.tier1Days);
  const tier2Days = numVal(params.tier2Days);
  const minYears = numVal(params.minYears);
  const capMonths = numVal(params.capMonths);
  const capFixed = numVal(params.capFixed);

  const dateOrderError = params.inputMode === "dates" && dateDur === null;
  const ok =
    !dateOrderError &&
    valid(lastBasic, years, months, days, tier1Days, tier2Days, minYears) &&
    lastBasic >= 0 &&
    years >= 0 &&
    months >= 0 &&
    months < 12 &&
    days >= 0 &&
    days < 31 &&
    tier1Days >= 0 &&
    tier2Days >= 0 &&
    minYears >= 0;

  const customRule: GratuityRule = {
    id: presetId,
    label: presetMeta.label,
    source: presetMeta.source,
    asOf: presetMeta.asOf,
    minYearsEligibility: minYears,
    dailyMethod:
      params.dailyMethod === "divide_26" || params.dailyMethod === "annual_365"
        ? params.dailyMethod
        : "divide_30",
    tier1DaysPerYear: tier1Days,
    tier2DaysPerYear: tier2Days,
    rounding:
      params.rounding === "completed" || params.rounding === "over6months" ? params.rounding : "prorata",
    capMonthsSalary: Number.isFinite(capMonths) && capMonths > 0 ? capMonths : undefined,
    capFixedAmount: Number.isFinite(capFixed) && capFixed > 0 ? capFixed : undefined,
    supportsResignationTier: presetMeta.supportsResignationTier,
  };

  const g = ok ? gratuityTiered(customRule, years, months, days, lastBasic, separation) : null;

  function applyPreset(id: GratuityPresetId) {
    const r = GRATUITY_PRESETS[id];
    update({
      preset: id,
      dailyMethod: r.dailyMethod,
      tier1Days: String(r.tier1DaysPerYear),
      tier2Days: String(r.tier2DaysPerYear),
      rounding: r.rounding,
      capMonths: String(r.capMonthsSalary ?? 0),
      capFixed: String(r.capFixedAmount ?? 0),
      minYears: String(r.minYearsEligibility),
    });
  }

  return (
    <div className="sl-stack">
      <div className="sl-bar">
        <div className="sl-row">
          <ShareLinkButton />
          <PrintButton />
        </div>
        <button type="button" className="tk-btn tk-btn-ghost tk-btn-sm" onClick={() => update(DEFAULTS)}>
          Reset
        </button>
      </div>

      <div className="tk-fields">
        <Field label="Country / legal preset (all editable)">
          <select value={presetId} onChange={(e) => applyPreset(e.target.value as GratuityPresetId)}>
            <option value="pk">Pakistan — Standing Orders (30d/yr, &gt;6m rounds up)</option>
            <option value="uae">UAE — 21d/30d Basic × 12/365, 2-yr cap</option>
            <option value="in">India — 15/26 × (Basic + DA), &gt;6m rounds up</option>
            <option value="ksa">Saudi Arabia — 15d/30d EOSB (resignation scale)</option>
            <option value="custom">Custom contract terms</option>
          </select>
        </Field>
        <Field label="Last monthly basic / qualifying wage">
          <input type="number" min={0} step="any" value={params.lastBasic} onChange={(e) => update({ lastBasic: e.target.value })} />
        </Field>
        <Field label="Service input mode">
          <select value={params.inputMode} onChange={(e) => update({ inputMode: e.target.value })}>
            <option value="dates">Joining &amp; leaving dates</option>
            <option value="manual">Years, months &amp; days</option>
          </select>
        </Field>
        {params.inputMode === "dates" ? (
          <>
            <Field label="Joining date">
              <input type="date" value={params.joinDate} onChange={(e) => update({ joinDate: e.target.value })} />
            </Field>
            <Field label="Leaving date">
              <input type="date" value={params.leaveDate} onChange={(e) => update({ leaveDate: e.target.value })} />
            </Field>
          </>
        ) : (
          <>
            <Field label="Years">
              <input type="number" min={0} step={1} value={params.years} onChange={(e) => update({ years: e.target.value })} />
            </Field>
            <Field label="Months (0–11)">
              <input type="number" min={0} max={11} step={1} value={params.months} onChange={(e) => update({ months: e.target.value })} />
            </Field>
            <Field label="Days (0–30)">
              <input type="number" min={0} max={30} step={1} value={params.days} onChange={(e) => update({ days: e.target.value })} />
            </Field>
          </>
        )}
        {presetMeta.supportsResignationTier && (
          <Field label="Separation type (KSA EOSB)">
            <select value={separation} onChange={(e) => update({ separation: e.target.value })}>
              <option value="termination">Employer termination / end of contract</option>
              <option value="resignation">Employee resignation</option>
            </select>
          </Field>
        )}
      </div>

      <p className="sl-note-banner">
        {presetMeta.source} (as of {presetMeta.asOf}). Rules change — verify against your employment contract and current statutory law.
      </p>

      <details>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>Customize calculation factors, rounding, and statutory caps</summary>
        <div className="tk-fields" style={{ marginTop: 12 }}>
          <Field label="Daily wage formula">
            <select value={params.dailyMethod} onChange={(e) => update({ dailyMethod: e.target.value })}>
              <option value="divide_30">Wage ÷ 30 (PK / KSA)</option>
              <option value="divide_26">Wage ÷ 26 working days (India)</option>
              <option value="annual_365">Wage × 12 ÷ 365 (UAE)</option>
            </select>
          </Field>
          <Field label="Rounding mode">
            <select value={params.rounding} onChange={(e) => update({ rounding: e.target.value })}>
              <option value="over6months">Part year &gt; 6 months counts as full year</option>
              <option value="prorata">Exact pro-rata days/months</option>
              <option value="completed">Completed full years only</option>
            </select>
          </Field>
          <Field label="Days/year (First 5 years)">
            <input type="number" min={0} step="any" value={params.tier1Days} onChange={(e) => update({ tier1Days: e.target.value })} />
          </Field>
          <Field label="Days/year (After 5 years)">
            <input type="number" min={0} step="any" value={params.tier2Days} onChange={(e) => update({ tier2Days: e.target.value })} />
          </Field>
          <Field label="Min service years">
            <input type="number" min={0} step="any" value={params.minYears} onChange={(e) => update({ minYears: e.target.value })} />
          </Field>
          <Field label="Cap (months of salary, 0 = none)">
            <input type="number" min={0} step="any" value={params.capMonths} onChange={(e) => update({ capMonths: e.target.value })} />
          </Field>
          <Field label="Cap (fixed currency amount, 0 = none)">
            <input type="number" min={0} step="any" value={params.capFixed} onChange={(e) => update({ capFixed: e.target.value })} />
          </Field>
        </div>
      </details>

      {dateOrderError && (
        <p className="tk-error" role="alert">
          Leaving date must be on or after the joining date.
        </p>
      )}
      {!dateOrderError && !ok && (
        <p className="tk-error" role="alert">
          Enter valid salary ≥ 0, non-negative service, and 0–11 months.
        </p>
      )}

      {g && (
        <>
          {!g.eligible && (
            <p className="sl-note-banner" role="status">
              Not yet eligible: {g.reason}
            </p>
          )}
          {g.capApplied && (
            <p className="sl-note-banner" role="status">
              Statutory cap applied (uncapped amount was {f(g.uncappedTotal)}).
            </p>
          )}

          <Results
            items={[
              { label: "Estimated gratuity", value: f(g.total), main: true },
              {
                label: "Exact service",
                value: `${years}y ${months}m ${days}d`,
                hint: `Counted under rule: ${f(g.countedYears, 2)} yrs`,
              },
              { label: "Daily wage", value: f(g.dailyWage) },
              ...(g.resignationFactor < 1
                ? [{ label: "Resignation entitlement", value: `${f(g.resignationFactor * 100, 1)}%` }]
                : []),
            ]}
          />

          {g.tiers.length > 0 && (
            <DataTable
              caption="Gratuity breakdown by service tier"
              columns={["Tier", "Years Applied", "Days / Year", "Tier Amount"]}
              rows={g.tiers.map((t) => [t.tier, f(t.yearsApplied, 2), String(t.daysPerYear), f(t.amount)])}
            />
          )}

          <p className="tk-muted">
            Planning how to invest your end-of-service lump sum? Project returns on{" "}
            <a href="https://retire-goals.netlify.app/" target="_blank" rel="noopener noreferrer">
              Retirement &amp; Goals Planner
            </a>{" "}
            or model Pakistan salary &amp; FBR exemptions via{" "}
            <a href="https://pk-tax.netlify.app/" target="_blank" rel="noopener noreferrer">
              PK Tax
            </a>
            .
          </p>
        </>
      )}
    </div>
  );
}
