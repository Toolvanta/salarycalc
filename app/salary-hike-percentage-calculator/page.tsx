import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "salary-hike-percentage-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Select monthly or yearly salary and input mode",
    text: "Enter your current salary and solve from a raise %, fixed raise amount, or new target salary—plus any promotion adjustment.",
  },
  {
    title: "Check real raise after inflation and arrears",
    text: "Enter current inflation % to see whether your raise gained real purchasing power, and enter elapsed months for back-dated arrears.",
  },
  {
    title: "Review multi-year salary vs inflation projection",
    text: "Inspect compounded future pay over 1–50 years alongside inflation-equivalent purchasing power and export CSV.",
  },
  {
    title: "Budget team-wide raises with CSV payroll mode",
    text: "Switch to Team Payroll CSV Increment to calculate total departmental budget impact from employee rows.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How do I calculate a salary increment percentage?",
    a: "Subtract your old salary from your new salary, divide by your old salary, and multiply by 100: Increment % = ((New − Old) ÷ Old) × 100. For instance, moving from 100,000 to 115,000 is a 15% raise.",
  },
  {
    q: "How are increment arrears calculated?",
    a: "Arrears equal your monthly salary increase multiplied by the number of back-dated months elapsed between the official effective date and the month payroll actually processes the raise.",
  },
  {
    q: "Did my raise beat inflation?",
    a: "Compare your increment against inflation using the Fisher formula: Real Raise = ((1 + Raise) ÷ (1 + Inflation)) − 1. If inflation ran 12% and your raise was 10%, your real purchasing power fell by roughly 1.8%.",
  },
  {
    q: "What is a normal annual increment?",
    a: "Merit increments in low-inflation markets typically range around 3%–5%, while higher-inflation economies such as Pakistan often see 8%–15% annual adjustments, with 15%–30%+ reserved for promotions or role changes.",
  },
  {
    q: "How does a raise compound over years?",
    a: "Because next year's percentage applies on top of this year's higher base, a consistent 10% annual raise doubles nominal salary in roughly 7.3 years (1.10^7 ≈ 1.95).",
  },
];

const ABOUT = (
  <>
    <h2>Increment Formulas, Real Raises &amp; Back-Dated Arrears</h2>
    <p>
      An increment letter feels exciting—yet headline percentage hikes only tell half the story. Evaluating purchasing power against inflation, calculating lump-sum arrears for delayed effective dates, and projecting compounding over 5–10 years reveals your true trajectory.
    </p>

    <h3>Core Increment Equations</h3>
    <ul>
      <li><strong>Raise %:</strong> <code>((NewSalary − CurrentSalary) / CurrentSalary) × 100</code></li>
      <li><strong>Real Raise After Inflation:</strong> <code>((1 + RaisePct/100) / (1 + InflationPct/100) − 1) × 100</code></li>
      <li><strong>Back-Dated Arrears:</strong> <code>MonthlyIncrease × EffectiveMonthsElapsed</code></li>
    </ul>

    <h3>Worked Arrears &amp; Inflation Example</h3>
    <p>
      Suppose your salary rises from <strong>120,000</strong> to <strong>138,000</strong>/month (<strong>+15%</strong>, <strong>+18,000/mo</strong>) effective January 1, approved on May payroll (4 months elapsed). Your lump-sum arrears equal <code>4 × 18,000 = 72,000</code> before withholding tax. Against <strong>8%</strong> annual inflation, your real raise is <code>(1.15 / 1.08) − 1 = +6.48%</code>. Estimate tax impact on <a href="https://pk-tax.netlify.app/">PK Tax</a> or track CPI trends on <a href="https://retire-goals.netlify.app/inflation/">Inflation Calculator</a>.
    </p>
  </>
);

export default function Page() {
  return (
    <ToolPage site={site} slug={SLUG} steps={STEPS} faqs={FAQS} about={ABOUT}>
      <Tool />
    </ToolPage>
  );
}
