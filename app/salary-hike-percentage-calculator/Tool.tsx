"use client";

import { useState } from "react";
import { formatNumber as f, valid } from "#shared/core";
import { DataTable, Field, PrintButton, Results, ShareLinkButton, Tabs, useUrlState } from "#shared/ui";
import { calculateArrears, increment, projectSalary, realRaisePct, teamPayrollIncrement, type IncrementMode } from "../../lib/salarylab/pay";

const DEFAULTS = {
  tab: "single",
  period: "month",
  current: "120000",
  mode: "percent",
  val: "12",
  promoPct: "0",
  inflation: "8",
  arrearsMonths: "0",
  years: "5",
};

function numVal(raw: string): number {
  const s = raw.trim();
  return s === "" ? NaN : Number(s);
}

export function Tool() {
  const [params, update] = useUrlState(DEFAULTS);
  const [teamCsv, setTeamCsv] = useState("Employee,Current Monthly,Custom Raise %\nAli,120000,15\nSara,150000,\nZain,95000,10");

  const period = params.period === "year" ? "year" : "month";
  const current = numVal(params.current);
  const mode: IncrementMode = params.mode === "amount" || params.mode === "new" ? params.mode : "percent";
  const val = numVal(params.val);
  const promoPct = params.promoPct.trim() === "" ? 0 : numVal(params.promoPct);
  const inflation = params.inflation.trim() === "" ? 0 : numVal(params.inflation);
  const arrearsMonths = params.arrearsMonths.trim() === "" ? 0 : numVal(params.arrearsMonths);
  const years = numVal(params.years);

  const ok =
    valid(current, val, promoPct, inflation, arrearsMonths, years) &&
    current > 0 &&
    years >= 0 &&
    years <= 50 &&
    inflation > -100 &&
    arrearsMonths >= 0 &&
    (mode === "percent" ? val > -100 : mode === "amount" ? val > -current : val > 0);

  const baseInc = ok ? increment(current, mode, val) : null;
  const combinedNewSalary = baseInc && promoPct !== 0 ? baseInc.newSalary * (1 + promoPct / 100) : baseInc?.newSalary ?? NaN;
  const combinedAmount = Number.isFinite(combinedNewSalary) ? combinedNewSalary - current : NaN;
  const combinedPct = Number.isFinite(combinedAmount) ? (combinedAmount / current) * 100 : NaN;

  const isCut = Number.isFinite(combinedPct) && combinedPct < 0;
  const realGain = Number.isFinite(combinedPct) ? realRaisePct(combinedPct, inflation) : NaN;
  const monthlyDelta = period === "month" ? combinedAmount : combinedAmount / 12;
  const arrearsTotal = Number.isFinite(monthlyDelta) ? calculateArrears(monthlyDelta, arrearsMonths) : 0;

  const rows = ok && Number.isFinite(combinedPct) ? projectSalary(current, combinedPct, Math.round(years), inflation) : [];
  const teamRes = Number.isFinite(val) && mode === "percent" ? teamPayrollIncrement(teamCsv, val) : teamPayrollIncrement(teamCsv, 10);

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

      <Tabs
        label="Increment calculator modes"
        value={params.tab}
        onChange={(tab) => update({ tab })}
        items={[
          {
            id: "single",
            label: "Individual Increment & Arrears",
            content: (
              <div className="sl-stack">
                <div className="tk-fields">
                  <Field label="Salary basis">
                    <select value={period} onChange={(e) => update({ period: e.target.value })}>
                      <option value="month">Monthly</option>
                      <option value="year">Yearly</option>
                    </select>
                  </Field>
                  <Field label={`Current salary (per ${period})`}>
                    <input type="number" min={1} step="any" value={params.current} onChange={(e) => update({ current: e.target.value })} />
                  </Field>
                  <Field label="Calculate from">
                    <select value={mode} onChange={(e) => update({ mode: e.target.value })}>
                      <option value="percent">Raise %</option>
                      <option value="amount">Raise amount</option>
                      <option value="new">New salary</option>
                    </select>
                  </Field>
                  <Field
                    label={mode === "percent" ? "Annual increment" : mode === "amount" ? `Increase (per ${period})` : `New salary (per ${period})`}
                    unit={mode === "percent" ? "%" : undefined}
                  >
                    <input type="number" step="any" value={params.val} onChange={(e) => update({ val: e.target.value })} />
                  </Field>
                  <Field label="Promotion bump (optional)" unit="%">
                    <input type="number" min={-99} max={200} step="any" value={params.promoPct} onChange={(e) => update({ promoPct: e.target.value })} />
                  </Field>
                  <Field label="Annual inflation rate" unit="%" hint="Checks real buying-power gain">
                    <input type="number" step="any" value={params.inflation} onChange={(e) => update({ inflation: e.target.value })} />
                  </Field>
                  <Field label="Back-dated arrears" unit="months" hint="Months elapsed since effective date">
                    <input type="number" min={0} max={36} step={1} value={params.arrearsMonths} onChange={(e) => update({ arrearsMonths: e.target.value })} />
                  </Field>
                  <Field label="Projection horizon" unit="years">
                    <input type="number" min={0} max={50} step={1} value={params.years} onChange={(e) => update({ years: e.target.value })} />
                  </Field>
                </div>

                {!ok && (
                  <p className="tk-error" role="alert">
                    Enter positive current salary, a raise keeping new salary &gt; 0, inflation &gt; -100%, and 0–50 years.
                  </p>
                )}

                {ok && Number.isFinite(combinedNewSalary) && (
                  <>
                    {isCut && (
                      <p className="sl-note-banner" role="status">
                        Pay cut notice: This reflects a {f(Math.abs(combinedPct))}% reduction in salary.
                      </p>
                    )}

                    <Results
                      items={[
                        { label: `New salary (per ${period})`, value: f(combinedNewSalary), main: true },
                        { label: isCut ? "Decrease" : "Increase", value: `${f(combinedAmount)} (${f(combinedPct)}%)` },
                        {
                          label: period === "year" ? "Monthly increase" : "Yearly increase",
                          value: f(period === "year" ? combinedAmount / 12 : combinedAmount * 12),
                        },
                        {
                          label: "Real raise after inflation",
                          value: `${f(realGain)}%`,
                          hint: realGain >= 0 ? "Beat inflation" : "Fell behind inflation",
                        },
                        ...(arrearsMonths > 0
                          ? [{ label: `Back-dated arrears (${arrearsMonths} mo)`, value: f(arrearsTotal) }]
                          : []),
                      ]}
                    />

                    {rows.length > 0 && (
                      <>
                        <div className="sl-stack" style={{ gap: 10 }}>
                          <strong>Raise vs {inflation}% Inflation Baseline</strong>
                          {rows.slice(0, 10).map((row) => {
                            const maxV = Math.max(row.salary, row.inflationEquivalent, 1);
                            const salW = Math.round((row.salary / maxV) * 100);
                            return (
                              <div key={row.year} style={{ display: "grid", gridTemplateColumns: "54px 1fr 110px", gap: 8, alignItems: "center", fontSize: 13 }}>
                                <span>Year {row.year}</span>
                                <div className="sl-bar-track" aria-hidden="true">
                                  <div className="sl-bar-seg-a" style={{ width: `${salW}%` }} />
                                </div>
                                <span style={{ textAlign: "right" }}>{f(row.salary, 0)}</span>
                              </div>
                            );
                          })}
                        </div>

                        <DataTable
                          caption="Multi-year salary vs inflation projection"
                          columns={["Year", `Projected Salary (/${period})`, "Yearly Increase", "Inflation-Matched Equivalent"]}
                          rows={rows.map((x) => [x.year, f(x.salary), f(x.raise), f(x.inflationEquivalent)])}
                          csvName="salary-increment-projection.csv"
                        />
                      </>
                    )}
                  </>
                )}
              </div>
            ),
          },
          {
            id: "team",
            label: "Team Payroll CSV Increment",
            content: (
              <div className="sl-stack">
                <Field label="Paste CSV (Name, Current Salary, Optional Custom Raise %)" hint={`Rows without custom % use ${mode === "percent" ? val : 10}%`}>
                  <textarea rows={6} value={teamCsv} onChange={(e) => setTeamCsv(e.target.value)} />
                </Field>
                <Results
                  items={[
                    { label: "New team monthly payroll", value: f(teamRes.totalNext), main: true },
                    { label: "Current payroll", value: f(teamRes.totalCurrent) },
                    { label: "Total budget increase", value: f(teamRes.totalIncrease) },
                  ]}
                />
                {teamRes.members.length > 0 && (
                  <DataTable
                    caption="Updated team salary table"
                    columns={["Name", "Current", "Raise %", "New Salary", "Increase"]}
                    rows={teamRes.members.map((m) => [m.name, f(m.current), `${f(m.raisePct)}%`, f(m.next), f(m.delta)])}
                  />
                )}
              </div>
            ),
          },
        ]}
      />

      <p className="tk-muted">
        Explore long-term purchasing power on{" "}
        <a href="https://retire-goals.netlify.app/inflation/" target="_blank" rel="noopener noreferrer">
          Retirement &amp; Goals Inflation Calculator
        </a>
        .
      </p>
    </div>
  );
}
