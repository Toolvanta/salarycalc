// Salary, freelance, overtime, increment, and gratuity math. Percentages are plain numbers (10 = 10%).

import type { GratuityRule } from "./presets";

export type Period = "year" | "month" | "week" | "day" | "hour";
export type WorkWeek = { hoursPerWeek: number; daysPerWeek: number; weeksPerYear: number };

/** Yearly multiplier for each period. */
function perYear(p: Period, w: WorkWeek): number {
  switch (p) {
    case "year": return 1;
    case "month": return 12;
    case "week": return w.weeksPerYear;
    case "day": return w.weeksPerYear * w.daysPerWeek;
    case "hour": return w.weeksPerYear * w.hoursPerWeek;
  }
}

/** Pay for one period -> pay for every period. */
export function salaryBreakdown(
  amount: number,
  period: Period,
  w: WorkWeek,
  unpaidLeaveDays = 0,
  partTimePct = 100,
): Record<Period, number> {
  const baseYearly = amount * perYear(period, w);
  const totalWorkDays = Math.max(1, w.weeksPerYear * w.daysPerWeek);
  const leaveFactor = Math.max(0, (totalWorkDays - Math.max(0, unpaidLeaveDays)) / totalWorkDays);
  const ptFactor = Math.max(0, Math.min(100, partTimePct)) / 100;
  const yearly = baseYearly * leaveFactor * ptFactor;
  const periods: Period[] = ["year", "month", "week", "day", "hour"];
  return Object.fromEntries(periods.map((p) => [p, yearly / perYear(p, w)])) as Record<Period, number>;
}

/** Salary structure split common across Pakistan & South Asia employers (all % of gross or basic configurable). */
export function salaryStructureSplit(
  grossMonthly: number,
  weights = { basicPct: 60, houseRentPct: 30, utilitiesMedicalPct: 10 },
) {
  const sum = Math.max(1, weights.basicPct + weights.houseRentPct + weights.utilitiesMedicalPct);
  const basic = grossMonthly * (weights.basicPct / sum);
  const houseRent = grossMonthly * (weights.houseRentPct / sum);
  const utilitiesMedical = grossMonthly * (weights.utilitiesMedicalPct / sum);
  return { basic, houseRent, utilitiesMedical, total: basic + houseRent + utilitiesMedical };
}

export type JobOffer = {
  label: string;
  yearlyPay: number;
  hoursPerWeek: number;
  annualBenefitsValue: number;
};

export function compareJobOffers(a: JobOffer, b: JobOffer) {
  const evalOffer = (o: JobOffer) => {
    const totalComp = o.yearlyPay + o.annualBenefitsValue;
    const effectiveHourly = o.hoursPerWeek > 0 ? totalComp / (52 * o.hoursPerWeek) : 0;
    return { ...o, totalComp, effectiveHourly };
  };
  const evalA = evalOffer(a);
  const evalB = evalOffer(b);
  return {
    a: evalA,
    b: evalB,
    yearlyDiff: evalB.totalComp - evalA.totalComp,
    hourlyDiff: evalB.effectiveHourly - evalA.effectiveHourly,
  };
}

export function remoteSalaryInPkr(
  foreignAnnualOrMonthly: number,
  isMonthly: boolean,
  fxRateToPkr: number,
  transferFeePct: number,
  hoursPerWeek: number,
) {
  const monthlyForeign = isMonthly ? foreignAnnualOrMonthly : foreignAnnualOrMonthly / 12;
  const netFactor = Math.max(0, 1 - transferFeePct / 100);
  const grossPkrMonthly = monthlyForeign * fxRateToPkr;
  const netPkrMonthly = grossPkrMonthly * netFactor;
  const netPkrYearly = netPkrMonthly * 12;
  const hourlyPkr = hoursPerWeek > 0 ? netPkrYearly / (52 * hoursPerWeek) : 0;
  return { grossPkrMonthly, netPkrMonthly, netPkrYearly, hourlyPkr };
}

export type FreelanceInputs = {
  /** Take-home income you want per year, after expenses and tax. */
  targetIncome: number;
  yearlyExpenses: number;
  /** Share of profit set aside for tax and social charges. */
  taxPct: number;
  weeksOff: number;
  hoursPerWeek: number;
  /** Share of working hours you can bill to clients. */
  billablePct: number;
  platformFeePct?: number;
  withdrawalFeePct?: number;
};

/** Hourly rate that covers the target income, expenses, tax, and optional platform/withdrawal fees over billable hours. */
export function freelanceRate(i: FreelanceInputs) {
  const platformFeePct = i.platformFeePct ?? 0;
  const withdrawalFeePct = i.withdrawalFeePct ?? 0;
  const prePlatformRevenue = i.targetIncome / (1 - i.taxPct / 100) + i.yearlyExpenses;
  const feeKeepFactor = (1 - platformFeePct / 100) * (1 - withdrawalFeePct / 100);
  const revenue = prePlatformRevenue / feeKeepFactor;
  const platformAndFxFees = revenue - prePlatformRevenue;
  const workWeeks = 52 - i.weeksOff;
  const billableHours = workWeeks * i.hoursPerWeek * (i.billablePct / 100);
  const hourly = revenue / billableHours;
  return {
    revenue,
    prePlatformRevenue,
    platformAndFxFees,
    tax: prePlatformRevenue - i.yearlyExpenses - i.targetIncome,
    billableHours,
    hourly,
    /** A full working day: hours per week / 5. */
    daily: (hourly * i.hoursPerWeek) / 5,
    weekly: revenue / workWeeks,
    monthly: revenue / 12,
  };
}

export function projectQuoteEstimate(hourlyRate: number, estimatedHours: number, bufferPct: number) {
  const baseCost = hourlyRate * estimatedHours;
  const bufferAmount = baseCost * (bufferPct / 100);
  return { baseCost, bufferAmount, totalQuote: baseCost + bufferAmount };
}

/** Overtime pay: regular hours at the base rate, extra hours at the multipliers. */
export function overtimePay(rate: number, regularHours: number, otHours: number, otMultiplier: number, dtHours = 0, dtMultiplier = 2) {
  const regular = rate * regularHours;
  const overtime = rate * otMultiplier * otHours;
  const doubleTime = rate * dtMultiplier * dtHours;
  return { regular, overtime, doubleTime, extra: overtime + doubleTime, total: regular + overtime + doubleTime, otRate: rate * otMultiplier };
}

/**
 * Splits a 7-day daily timesheet into regular and overtime hours without double-counting
 * daily vs weekly thresholds.
 */
export function overtimeFromTimesheet(
  dailyHours: number[],
  hourlyRate: number,
  dailyThreshold: number,
  weeklyThreshold: number,
  otMultiplier: number,
  holidayHours = 0,
  holidayMultiplier = 2,
  nightShiftPremiumPct = 0,
) {
  let dailyRegularSum = 0;
  let dailyOtHours = 0;
  for (const h of dailyHours) {
    const clean = Math.max(0, Math.min(24, h));
    if (clean > dailyThreshold) {
      dailyRegularSum += dailyThreshold;
      dailyOtHours += clean - dailyThreshold;
    } else {
      dailyRegularSum += clean;
    }
  }
  const extraWeeklyOt = Math.max(0, dailyRegularSum - weeklyThreshold);
  const regularHours = Math.min(dailyRegularSum, weeklyThreshold);
  const otHours = dailyOtHours + extraWeeklyOt;
  const effectiveRate = hourlyRate * (1 + nightShiftPremiumPct / 100);
  const pay = overtimePay(effectiveRate, regularHours, otHours, otMultiplier, holidayHours, holidayMultiplier);
  return { regularHours, otHours, holidayHours, ...pay };
}

export type IncrementMode = "percent" | "amount" | "new";

/** Works out the new salary, raise amount and raise % from any one of them. */
export function increment(current: number, mode: IncrementMode, value: number) {
  const next = mode === "percent" ? current * (1 + value / 100) : mode === "amount" ? current + value : value;
  return { newSalary: next, amount: next - current, percent: ((next - current) / current) * 100 };
}

export function realRaisePct(nominalRaisePct: number, inflationPct: number): number {
  return ((1 + nominalRaisePct / 100) / (1 + inflationPct / 100) - 1) * 100;
}

export function calculateArrears(monthlyIncrease: number, effectiveMonths: number): number {
  return monthlyIncrease * Math.max(0, effectiveMonths);
}

/** Salary for each of the next `years` years with the same raise % every year. */
export function projectSalary(current: number, percent: number, years: number, inflationPct = 0) {
  const rows: { year: number; salary: number; raise: number; inflationEquivalent: number }[] = [];
  let s = current;
  let infSal = current;
  for (let year = 1; year <= years; year++) {
    const next = s * (1 + percent / 100);
    infSal = infSal * (1 + inflationPct / 100);
    rows.push({ year, salary: next, raise: next - s, inflationEquivalent: infSal });
    s = next;
  }
  return rows;
}

export function teamPayrollIncrement(csvText: string, defaultRaisePct: number) {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const members: Array<{ name: string; current: number; raisePct: number; next: number; delta: number }> = [];
  for (const line of lines) {
    const cols = line.split(",").map((c) => c.trim());
    const current = Number(cols[1]);
    if (!Number.isFinite(current) || current <= 0) continue;
    const raisePct = cols[2] !== undefined && Number.isFinite(Number(cols[2])) ? Number(cols[2]) : defaultRaisePct;
    const next = current * (1 + raisePct / 100);
    members.push({ name: cols[0] || "Employee", current, raisePct, next, delta: next - current });
  }
  const totalCurrent = members.reduce((a, m) => a + m.current, 0);
  const totalNext = members.reduce((a, m) => a + m.next, 0);
  return { members, totalCurrent, totalNext, totalIncrease: totalNext - totalCurrent };
}

/**
 * Exact service length from ISO YYYY-MM-DD joining & leaving dates.
 * Returns null if leaving date precedes joining date or dates are invalid.
 */
export function serviceDuration(joiningIso: string, leavingIso: string): { years: number; months: number; days: number } | null {
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(joiningIso.trim());
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(leavingIso.trim());
  if (!a || !b) return null;
  const start = new Date(Date.UTC(Number(a[1]), Number(a[2]) - 1, Number(a[3])));
  const end = new Date(Date.UTC(Number(b[1]), Number(b[2]) - 1, Number(b[3])));
  if (end < start) return null;

  let years = end.getUTCFullYear() - start.getUTCFullYear();
  let months = end.getUTCMonth() - start.getUTCMonth();
  let days = end.getUTCDate() - start.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLast = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLast;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

/**
 * Generic gratuity: (last basic monthly salary ÷ days in a month) × days paid per year × years.
 */
export function gratuity(
  lastBasic: number,
  years: number,
  months: number,
  daysPerYear = 30,
  monthDivisor = 30,
  completedYearsOnly: boolean | "completed" | "prorata" | "over6months" = false,
) {
  const mode =
    completedYearsOnly === true
      ? "completed"
      : completedYearsOnly === false
        ? "prorata"
        : completedYearsOnly;
  const service =
    mode === "completed"
      ? years
      : mode === "over6months"
        ? months >= 6 ? years + 1 : years
        : years + months / 12;
  const dailyWage = lastBasic / monthDivisor;
  return { service, dailyWage, perYear: dailyWage * daysPerYear, total: dailyWage * daysPerYear * service };
}

export type TierBreakdownRow = {
  tier: string;
  yearsApplied: number;
  daysPerYear: number;
  amount: number;
};

export function gratuityTiered(
  rule: GratuityRule,
  years: number,
  months: number,
  days: number,
  lastBasic: number,
  separation: "termination" | "resignation" = "termination",
) {
  const rawExactYears = years + months / 12 + days / 365;
  const countedYears =
    rule.rounding === "completed"
      ? years
      : rule.rounding === "over6months"
        ? months > 6 || (months === 6 && days > 0)
          ? years + 1
          : years
        : rawExactYears;

  const dailyWage =
    rule.dailyMethod === "annual_365"
      ? (lastBasic * 12) / 365
      : rule.dailyMethod === "divide_26"
        ? lastBasic / 26
        : lastBasic / 30;

  if (rawExactYears < rule.minYearsEligibility) {
    return {
      eligible: false,
      reason: `Minimum service of ${rule.minYearsEligibility} year(s) required under ${rule.label}.`,
      countedYears,
      dailyWage,
      tiers: [] as TierBreakdownRow[],
      uncappedTotal: 0,
      resignationFactor: 0,
      total: 0,
      capApplied: false,
    };
  }

  const tier1Years = Math.min(countedYears, 5);
  const tier2Years = Math.max(0, countedYears - 5);
  const tier1Amt = tier1Years * rule.tier1DaysPerYear * dailyWage;
  const tier2Amt = tier2Years * rule.tier2DaysPerYear * dailyWage;

  const tiers: TierBreakdownRow[] = [];
  if (tier1Years > 0) {
    tiers.push({
      tier: rule.tier1DaysPerYear === rule.tier2DaysPerYear ? "All service years" : "First 5 years",
      yearsApplied: tier1Years,
      daysPerYear: rule.tier1DaysPerYear,
      amount: tier1Amt,
    });
  }
  if (tier2Years > 0) {
    tiers.push({
      tier: "Years above 5",
      yearsApplied: tier2Years,
      daysPerYear: rule.tier2DaysPerYear,
      amount: tier2Amt,
    });
  }

  let resignationFactor = 1;
  if (rule.supportsResignationTier && separation === "resignation") {
    if (rawExactYears < 2) resignationFactor = 0;
    else if (rawExactYears < 5) resignationFactor = 1 / 3;
    else if (rawExactYears < 10) resignationFactor = 2 / 3;
  }

  const uncappedTotal = (tier1Amt + tier2Amt) * resignationFactor;
  let total = uncappedTotal;
  let capApplied = false;

  if (rule.capMonthsSalary && lastBasic > 0) {
    const cap = lastBasic * rule.capMonthsSalary;
    if (total > cap) {
      total = cap;
      capApplied = true;
    }
  }
  if (rule.capFixedAmount && total > rule.capFixedAmount) {
    total = rule.capFixedAmount;
    capApplied = true;
  }

  return {
    eligible: true,
    reason: null as string | null,
    countedYears,
    dailyWage,
    tiers,
    uncappedTotal,
    resignationFactor,
    total,
    capApplied,
  };
}
