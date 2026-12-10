import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "overtime-pay-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Select a statutory preset or custom overtime multiplier",
    text: "Load editable rules for Pakistan Factories Act (2×), US FLSA (1.5×), UAE Labour Law (1.25×/1.5×), or India Factories Act (2×).",
  },
  {
    title: "Enter your hourly rate or monthly salary divisor",
    text: "Provide an hourly rate directly or divide monthly salary by 173.33, 208 (26×8), or 240 (30×8) hours.",
  },
  {
    title: "Enter direct OT hours or fill a 7-day daily timesheet",
    text: "Log regular/OT hours directly or enter Mon–Sun daily hours to automatically split daily and weekly thresholds without double-counting.",
  },
  {
    title: "Include holiday/off-day hours or print your OT statement",
    text: "Add holiday/double-time hours and optional night shift premium %, then print a clean summary statement.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How is overtime pay calculated?",
    a: "Overtime pay equals Base Hourly Rate × Overtime Multiplier × Overtime Hours, plus any Holiday/Double-Time hours × Holiday Multiplier, added onto regular pay.",
  },
  {
    q: "What is the overtime rate in Pakistan?",
    a: "Under the Factories Act 1934 (Section 47), factory workers exceeding 9 hours per day or 48 hours per week are entitled to twice their ordinary rate of pay (2×). Rules vary by provincial Shops & Establishments ordinances and contracts.",
  },
  {
    q: "How do I find my hourly rate from a monthly salary?",
    a: "Divide your monthly pay by contractual monthly hours: 40h × 52 ÷ 12 = 173.33 hours, 26 working days × 8h = 208 hours, or 30 calendar days × 8h = 240 hours (common in Gulf basic-salary contracts).",
  },
  {
    q: "What is time and a half?",
    a: "Time and a half means 1.5× your normal hourly wage—for example, $20/hr becomes $30/hr for qualifying overtime hours, standard under US FLSA rules over 40 hours per week.",
  },
  {
    q: "Is overtime calculated daily or weekly?",
    a: "That depends on jurisdiction: US FLSA is weekly (>40h/wk), while Pakistan and India consider both daily (>9h/day) and weekly (>48h/wk) thresholds—and hours already paid as daily OT are excluded from the weekly sum so they are not double-counted.",
  },
];

const ABOUT = (
  <>
    <h2>Overtime Multipliers, Monthly Salary Divisors &amp; Timesheet Math</h2>
    <p>
      Overtime rules differ sharply across countries, industries, and employment contracts—both in what multiplier applies (1.25×, 1.5×, or 2×) and in how monthly salaries convert into an ordinary hourly rate.
    </p>

    <h3>Common Statutory Comparison (Verify Contract &amp; Current Law)</h3>
    <table>
      <thead>
        <tr>
          <th>Jurisdiction / Rule</th>
          <th>Regular Cap</th>
          <th>Standard OT</th>
          <th>Holiday / Night</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Pakistan Factories Act (Sec 47)</td><td>9h/day · 48h/wk</td><td>2.0×</td><td>2.0×</td></tr>
        <tr><td>UAE Labour Law (Decree 33)</td><td>8h/day · 48h/wk</td><td>1.25×</td><td>1.5× (night / off-day)</td></tr>
        <tr><td>US FLSA</td><td>40h/week</td><td>1.5×</td><td>Employer policy</td></tr>
        <tr><td>India Factories Act (Sec 59)</td><td>9h/day · 48h/wk</td><td>2.0×</td><td>2.0×</td></tr>
      </tbody>
    </table>

    <h3>No Double-Counting in Daily + Weekly Splits</h3>
    <p>
      In 7-day timesheet mode, hours exceeding the daily cap are counted as daily overtime first; remaining regular hours up to the weekly threshold count as regular pay, and any regular-bucket excess over the weekly threshold adds weekly overtime. Need to convert employee hours for client billing or payslips? Visit <a href="https://time-desk.netlify.app/timesheet/">Time Desk</a> or <a href="/salary-slip-generator/">Salary Slip Generator</a>.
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
