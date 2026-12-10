"use client";

import { useState } from "react";
import { formatNumber as f, valid } from "#shared/core";
import { Field, PrintButton, Results, ShareLinkButton, Tabs, useUrlState } from "#shared/ui";
import { overtimeFromTimesheet, overtimePay } from "../../lib/salarylab/pay";
import { OVERTIME_PRESETS } from "../../lib/salarylab/presets";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DEFAULTS = {
  tab: "direct",
  ruleId: "pk",
  basis: "hourly",
  pay: "20",
  monthlyHours: "208",
  regHours: "40",
  otHours: "5",
  otMult: "2",
  dtHours: "0",
  dtMult: "2",
  nightPct: "0",
  dailyThreshold: "9",
  weeklyThreshold: "48",
};

function numVal(raw: string): number {
  const s = raw.trim();
  return s === "" ? NaN : Number(s);
}

export function Tool() {
  const [params, update] = useUrlState(DEFAULTS);
  const [daily, setDaily] = useState<string[]>(["9", "9", "9", "9", "9", "6", "0"]);

  const basis = params.basis === "monthly" ? "monthly" : "hourly";
  const pay = numVal(params.pay);
  const monthlyHours = numVal(params.monthlyHours);
  const regHours = numVal(params.regHours);
  const otHours = numVal(params.otHours);
  const otMult = numVal(params.otMult);
  const dtHours = numVal(params.dtHours);
  const dtMult = numVal(params.dtMult);
  const nightPct = params.nightPct.trim() === "" ? 0 : numVal(params.nightPct);
  const dailyThreshold = numVal(params.dailyThreshold);
  const weeklyThreshold = numVal(params.weeklyThreshold);

  const baseRate = basis === "hourly" ? pay : pay / monthlyHours;
  const effectiveRate = baseRate * (1 + (Number.isFinite(nightPct) ? nightPct : 0) / 100);

  const ok =
    valid(pay, regHours, otHours, otMult, dtHours, dtMult, baseRate, nightPct) &&
    pay >= 0 &&
    (basis === "hourly" || monthlyHours > 0) &&
    regHours >= 0 &&
    otHours >= 0 &&
    otMult >= 1 &&
    dtHours >= 0 &&
    dtMult >= 1 &&
    nightPct >= 0 &&
    nightPct <= 200;

  const directRes = ok ? overtimePay(effectiveRate, regHours, otHours, otMult, dtHours, dtMult) : null;

  const dailyNums = daily.map((d) => Number(d));
  const dailyInvalid = dailyNums.some((d) => !Number.isFinite(d) || d < 0 || d > 24);
  const tsOk =
    ok &&
    !dailyInvalid &&
    valid(dailyThreshold, weeklyThreshold) &&
    dailyThreshold > 0 &&
    dailyThreshold <= 24 &&
    weeklyThreshold > 0;

  const tsRes = tsOk
    ? overtimeFromTimesheet(
        dailyNums,
        baseRate,
        dailyThreshold,
        weeklyThreshold,
        otMult,
        dtHours,
        dtMult,
        nightPct,
      )
    : null;

  const activePreset = OVERTIME_PRESETS.find((p) => p.id === params.ruleId);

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
        <Field label="Statutory / contract preset (editable)">
          <select
            value={params.ruleId}
            onChange={(e) => {
              const id = e.target.value;
              const p = OVERTIME_PRESETS.find((x) => x.id === id);
              if (p) {
                update({
                  ruleId: id,
                  otMult: String(p.otMultiplier),
                  dtMult: String(p.holidayMultiplier),
                  monthlyHours: String(p.monthlyDivisorHours),
                  dailyThreshold: String(p.dailyThreshold),
                  weeklyThreshold: String(p.weeklyThreshold),
                });
              } else {
                update({ ruleId: id });
              }
            }}
          >
            {OVERTIME_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} ({p.asOf})
              </option>
            ))}
            <option value="custom">Custom multipliers</option>
          </select>
        </Field>
        <Field label="Pay basis">
          <select value={basis} onChange={(e) => update({ basis: e.target.value })}>
            <option value="hourly">Hourly rate</option>
            <option value="monthly">Monthly salary</option>
          </select>
        </Field>
        <Field label={basis === "hourly" ? "Hourly rate" : "Monthly salary"}>
          <input type="number" min={0} step="any" value={params.pay} onChange={(e) => update({ pay: e.target.value })} />
        </Field>
        {basis === "monthly" && (
          <Field label="Monthly hours divisor" hint="Common: 173.33 (40h), 208 (26×8), 240 (30×8)">
            <select value={params.monthlyHours} onChange={(e) => update({ monthlyHours: e.target.value })}>
              <option value="173.33">173.33 hrs (40h/wk US/EU)</option>
              <option value="208">208 hrs (26 days × 8h)</option>
              <option value="240">240 hrs (30 days × 8h)</option>
            </select>
          </Field>
        )}
        <Field label="Overtime multiplier" unit="×">
          <input type="number" min={1} step="any" value={params.otMult} onChange={(e) => update({ otMult: e.target.value })} />
        </Field>
        <Field label="Holiday / weekly-off hours">
          <input type="number" min={0} step="any" value={params.dtHours} onChange={(e) => update({ dtHours: e.target.value })} />
        </Field>
        <Field label="Holiday multiplier" unit="×">
          <input type="number" min={1} step="any" value={params.dtMult} onChange={(e) => update({ dtMult: e.target.value })} />
        </Field>
        <Field label="Night shift premium" unit="%">
          <input type="number" min={0} max={200} step="any" value={params.nightPct} onChange={(e) => update({ nightPct: e.target.value })} />
        </Field>
      </div>

      {activePreset && (
        <p className="sl-note-banner">
          Preset source ({activePreset.asOf}): {activePreset.source}. Rules change — check your contract and current law.
        </p>
      )}

      <Tabs
        label="Overtime calculation mode"
        value={params.tab}
        onChange={(tab) => update({ tab })}
        items={[
          {
            id: "direct",
            label: "Direct Regular & OT Hours",
            content: (
              <div className="sl-stack">
                <div className="tk-fields">
                  <Field label="Regular hours worked">
                    <input type="number" min={0} step="any" value={params.regHours} onChange={(e) => update({ regHours: e.target.value })} />
                  </Field>
                  <Field label="Overtime hours">
                    <input type="number" min={0} step="any" value={params.otHours} onChange={(e) => update({ otHours: e.target.value })} />
                  </Field>
                </div>
                {!ok && <p className="tk-error" role="alert">Enter non-negative pay/hours and multipliers ≥ 1×.</p>}
                {directRes && (
                  <Results
                    items={[
                      { label: "Total pay", value: f(directRes.total), main: true },
                      { label: "Overtime & holiday pay", value: f(directRes.extra) },
                      { label: "Regular pay", value: f(directRes.regular) },
                      { label: "Effective hourly rate", value: f(effectiveRate) },
                      { label: "Overtime hourly rate", value: f(directRes.otRate) },
                    ]}
                  />
                )}
              </div>
            ),
          },
          {
            id: "timesheet",
            label: "7-Day Daily Timesheet Split",
            content: (
              <div className="sl-stack">
                <div className="tk-fields">
                  <Field label="Daily OT threshold" unit="hrs/day">
                    <input type="number" min={1} max={24} step="any" value={params.dailyThreshold} onChange={(e) => update({ dailyThreshold: e.target.value })} />
                  </Field>
                  <Field label="Weekly OT threshold" unit="hrs/wk">
                    <input type="number" min={1} max={168} step="any" value={params.weeklyThreshold} onChange={(e) => update({ weeklyThreshold: e.target.value })} />
                  </Field>
                </div>
                <div className="tk-fields">
                  {DAYS.map((day, idx) => (
                    <Field key={day} label={`${day} hours (0–24)`}>
                      <input
                        type="number"
                        min={0}
                        max={24}
                        step="any"
                        value={daily[idx]}
                        onChange={(e) => setDaily((prev) => prev.map((v, j) => (j === idx ? e.target.value : v)))}
                      />
                    </Field>
                  ))}
                </div>
                {(!tsOk || dailyInvalid) && (
                  <p className="tk-error" role="alert">Each daily entry must be between 0 and 24 hours.</p>
                )}
                {tsRes && (
                  <Results
                    items={[
                      { label: "Total weekly pay", value: f(tsRes.total), main: true },
                      { label: "Regular hrs / OT hrs", value: `${f(tsRes.regularHours, 1)}h / ${f(tsRes.otHours, 1)}h` },
                      { label: "Overtime & holiday earnings", value: f(tsRes.extra) },
                      { label: "Overtime hourly rate", value: f(tsRes.otRate) },
                    ]}
                  />
                )}
              </div>
            ),
          },
        ]}
      />

      <p className="tk-muted">
        Track multi-week shift logs in{" "}
        <a href="https://time-desk.netlify.app/timesheet/" target="_blank" rel="noopener noreferrer">
          Time Desk Timesheet Calculator
        </a>
        .
      </p>
    </div>
  );
}
