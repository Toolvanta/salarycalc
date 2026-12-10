import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateArrears,
  compareJobOffers,
  freelanceRate,
  gratuity,
  gratuityTiered,
  increment,
  overtimeFromTimesheet,
  overtimePay,
  projectQuoteEstimate,
  projectSalary,
  realRaisePct,
  remoteSalaryInPkr,
  salaryBreakdown,
  salaryStructureSplit,
  serviceDuration,
  teamPayrollIncrement,
} from "./pay.ts";
import { GRATUITY_PRESETS } from "./presets.ts";

const near = (a: number, b: number, tol = 0.05) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);
const week = { hoursPerWeek: 40, daysPerWeek: 5, weeksPerYear: 52 };

test("salary breakdown, unpaid leave, structure split, FX & offer compare", () => {
  const b = salaryBreakdown(52000, "year", week);
  near(b.month, 4333.33);
  near(b.week, 1000);
  near(b.day, 200);
  near(b.hour, 25);

  const unpaid = salaryBreakdown(52000, "year", week, 26, 100);
  near(unpaid.year, 46800);

  const split = salaryStructureSplit(100000);
  near(split.basic, 60000);
  near(split.houseRent, 30000);

  const remote = remoteSalaryInPkr(3000, true, 278, 2, 40);
  near(remote.netPkrMonthly, 3000 * 278 * 0.98);

  const cmp = compareJobOffers(
    { label: "A", yearlyPay: 100000, hoursPerWeek: 40, annualBenefitsValue: 5000 },
    { label: "B", yearlyPay: 115000, hoursPerWeek: 50, annualBenefitsValue: 0 },
  );
  assert.ok(cmp.hourlyDiff < 0); // Offer A pays better per hour worked
});

test("freelancer rate with platform fee gross-up & project quote", () => {
  const r = freelanceRate({ targetIncome: 60000, yearlyExpenses: 10000, taxPct: 25, weeksOff: 6, hoursPerWeek: 40, billablePct: 50 });
  near(r.revenue, 90000);
  near(r.hourly, 97.83);

  const upwork = freelanceRate({
    targetIncome: 60000,
    yearlyExpenses: 10000,
    taxPct: 25,
    weeksOff: 6,
    hoursPerWeek: 40,
    billablePct: 50,
    platformFeePct: 10,
  });
  near(upwork.revenue, 100000);
  const quote = projectQuoteEstimate(upwork.hourly, 40, 20);
  near(quote.totalQuote, upwork.hourly * 48);
});

test("overtime pay & timesheet split without double-counting", () => {
  const o = overtimePay(20, 40, 5, 1.5, 2, 2);
  near(o.total, 1030);

  const ts = overtimeFromTimesheet([10, 10, 8, 8, 8, 0, 0], 20, 8, 40, 1.5);
  assert.equal(ts.regularHours, 40);
  assert.equal(ts.otHours, 4);
  near(ts.overtime, 120);
});

test("increment, real raise after inflation, arrears & team payroll", () => {
  const p = increment(50000, "percent", 10);
  near(p.newSalary, 55000);
  near(realRaisePct(10, 10), 0);
  near(calculateArrears(5000, 4), 20000);
  const rows = projectSalary(1000, 10, 2);
  near(rows[1].salary, 1210);

  const team = teamPayrollIncrement("Name,Salary\nAli,100000\nSara,150000", 10);
  near(team.totalIncrease, 25000);
});

test("gratuity generic & tiered presets (PK >6m, UAE cap, KSA resignation, date service)", () => {
  near(gratuity(30000, 5, 6).total, 165000);
  near(gratuity(30000, 5, 6, 30, 30, true).total, 150000);
  near(gratuity(30000, 5, 6, 30, 30, "over6months").total, 180000);

  const dur = serviceDuration("2020-01-01", "2026-07-15");
  assert.deepEqual(dur, { years: 6, months: 6, days: 14 });
  assert.equal(serviceDuration("2026-05-01", "2025-01-01"), null);

  // Pakistan: 6y 6m14d -> 7 years counted * 30 days
  const pk = gratuityTiered(GRATUITY_PRESETS.pk, 6, 6, 14, 60000);
  assert.equal(pk.countedYears, 7);
  near(pk.total, 420000);

  // UAE 2-year cap check (60 yrs would exceed 24 months)
  const uaeCap = gratuityTiered(GRATUITY_PRESETS.uae, 60, 0, 0, 10000);
  assert.equal(uaeCap.capApplied, true);
  near(uaeCap.total, 240000);

  // KSA resignation 4 years -> 1/3 reduction
  const ksaResign = gratuityTiered(GRATUITY_PRESETS.ksa, 4, 0, 0, 30000, "resignation");
  near(ksaResign.resignationFactor, 1 / 3);
  near(ksaResign.total, 4 * 15 * 1000 * (1 / 3));
});
