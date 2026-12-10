/** Editable law-based and platform fee presets for Salary & Freelance. Rules change — always verify against current contracts and local law. */

export type PlatformFeePreset = {
  id: string;
  label: string;
  feePct: number;
  note: string;
  asOf: string;
};

export const PLATFORM_PRESETS: PlatformFeePreset[] = [
  { id: "direct", label: "Direct client (0%)", feePct: 0, note: "Bank wire / Payoneer / Wise direct invoice", asOf: "2026-01" },
  { id: "upwork", label: "Upwork (10% flat / tiered)", feePct: 10, note: "Upwork service fee structure (editable)", asOf: "2026-01" },
  { id: "fiverr", label: "Fiverr (20%)", feePct: 20, note: "Standard 20% marketplace commission", asOf: "2026-01" },
  { id: "toptal", label: "Custom agency / portal", feePct: 15, note: "Adjust to match contract fee", asOf: "2026-01" },
];

export type OvertimeRulePreset = {
  id: string;
  label: string;
  source: string;
  asOf: string;
  dailyThreshold: number;
  weeklyThreshold: number;
  otMultiplier: number;
  holidayMultiplier: number;
  monthlyDivisorHours: number;
};

export const OVERTIME_PRESETS: OvertimeRulePreset[] = [
  {
    id: "pk",
    label: "Pakistan Factories Act (2×)",
    source: "Factories Act 1934 Sec 47 (2× ordinary rate over 9h/day or 48h/week)",
    asOf: "2026-01",
    dailyThreshold: 9,
    weeklyThreshold: 48,
    otMultiplier: 2,
    holidayMultiplier: 2,
    monthlyDivisorHours: 208,
  },
  {
    id: "us",
    label: "US FLSA (1.5× over 40h/wk)",
    source: "US Fair Labor Standards Act (1.5× weekly hours above 40h)",
    asOf: "2026-01",
    dailyThreshold: 24,
    weeklyThreshold: 40,
    otMultiplier: 1.5,
    holidayMultiplier: 2,
    monthlyDivisorHours: 173.33,
  },
  {
    id: "uae",
    label: "UAE Labour Law (1.25× / 1.5× night)",
    source: "UAE Federal Decree-Law No. 33 (1.25× normal OT, 1.5× 10pm–4am / off-day)",
    asOf: "2026-01",
    dailyThreshold: 8,
    weeklyThreshold: 48,
    otMultiplier: 1.25,
    holidayMultiplier: 1.5,
    monthlyDivisorHours: 240,
  },
  {
    id: "in",
    label: "India Factories Act (2×)",
    source: "Factories Act 1948 Sec 59 (2× over 9h/day or 48h/week)",
    asOf: "2026-01",
    dailyThreshold: 9,
    weeklyThreshold: 48,
    otMultiplier: 2,
    holidayMultiplier: 2,
    monthlyDivisorHours: 208,
  },
];

export type GratuityPresetId = "pk" | "uae" | "in" | "ksa" | "custom";

export type GratuityRule = {
  id: GratuityPresetId;
  label: string;
  source: string;
  asOf: string;
  minYearsEligibility: number;
  dailyMethod: "divide_30" | "divide_26" | "annual_365";
  tier1DaysPerYear: number; // first 5 years (or flat)
  tier2DaysPerYear: number; // after 5 years
  rounding: "completed" | "prorata" | "over6months";
  capMonthsSalary?: number;
  capFixedAmount?: number;
  supportsResignationTier?: boolean;
};

export const GRATUITY_PRESETS: Record<GratuityPresetId, GratuityRule> = {
  pk: {
    id: "pk",
    label: "Pakistan (Standing Orders)",
    source: "Industrial & Commercial Employment (Standing Orders) Ordinance — 30 days gross/wages per year, >6 months counts as 1 year",
    asOf: "2026-01",
    minYearsEligibility: 1,
    dailyMethod: "divide_30",
    tier1DaysPerYear: 30,
    tier2DaysPerYear: 30,
    rounding: "over6months",
  },
  uae: {
    id: "uae",
    label: "UAE Labour Law (21/30 days)",
    source: "UAE Federal Decree-Law No. 33 — 21 days basic (yrs 1–5), 30 days after, daily wage = basic × 12/365, capped at 2 yrs salary",
    asOf: "2026-01",
    minYearsEligibility: 1,
    dailyMethod: "annual_365",
    tier1DaysPerYear: 21,
    tier2DaysPerYear: 30,
    rounding: "prorata",
    capMonthsSalary: 24,
  },
  in: {
    id: "in",
    label: "India (Payment of Gratuity Act)",
    source: "Payment of Gratuity Act 1972 — (15/26) × (Basic + DA) × completed years (>6 months rounds up), statutory ceiling configurable",
    asOf: "2026-01",
    minYearsEligibility: 5,
    dailyMethod: "divide_26",
    tier1DaysPerYear: 15,
    tier2DaysPerYear: 15,
    rounding: "over6months",
    capFixedAmount: 2000000,
  },
  ksa: {
    id: "ksa",
    label: "Saudi Arabia (Labor Law EOSB)",
    source: "Saudi Labor Law Art. 84–85 — 15 days/yr (first 5 yrs), 30 days/yr after; resignation scales at <2y (0%), 2–5y (1/3), 5–10y (2/3), 10y+ (100%)",
    asOf: "2026-01",
    minYearsEligibility: 0,
    dailyMethod: "divide_30",
    tier1DaysPerYear: 15,
    tier2DaysPerYear: 30,
    rounding: "prorata",
    supportsResignationTier: true,
  },
  custom: {
    id: "custom",
    label: "Custom Contract Rule",
    source: "User-defined contract parameters",
    asOf: "2026-01",
    minYearsEligibility: 0,
    dailyMethod: "divide_30",
    tier1DaysPerYear: 30,
    tier2DaysPerYear: 30,
    rounding: "completed",
  },
};
