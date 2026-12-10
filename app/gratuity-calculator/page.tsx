import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "gratuity-calculator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Select country rule preset or custom terms",
    text: "Load editable rules for Pakistan Standing Orders, UAE Labour Law, India Gratuity Act, or Saudi EOSB—every factor stays editable.",
  },
  {
    title: "Enter qualifying wage and joining/leaving dates",
    text: "Provide your last basic/qualifying salary and exact joining and exit dates (or enter years, months, and days manually).",
  },
  {
    title: "Choose separation type and review caps or rounding",
    text: "Select termination vs resignation (where applicable, such as KSA EOSB) and inspect statutory 2-year or fixed-amount ceilings.",
  },
  {
    title: "Review tier breakdown and print payout statement",
    text: "Inspect first-5-years vs 5+-years calculations in the breakdown table and print a clean end-of-service worksheet.",
  },
];

const FAQS: Faq[] = [
  {
    q: "How is gratuity calculated in Pakistan?",
    a: "Under the Standing Orders Ordinance, qualifying employees typically receive 30 days' wages (last drawn salary/gross or contractual basic per employer policy) for every completed year of service or any part exceeding 6 months.",
  },
  {
    q: "How is UAE gratuity calculated for 5+ years?",
    a: "Under UAE Federal Decree-Law No. 33, employees completing at least 1 year earn 21 days of basic salary per year for the first 5 years and 30 days per year for each year beyond 5, computed on daily wage = (Basic × 12) ÷ 365 and capped at 2 years' total wage.",
  },
  {
    q: "Does a part year count for gratuity?",
    a: "Yes depending on jurisdiction: Pakistan Standing Orders and India's Gratuity Act round any period exceeding 6 months up to a full year, whereas UAE and Saudi Arabia generally calculate partial years strictly pro-rata after passing minimum tenure.",
  },
  {
    q: "Is gratuity paid on basic or gross salary?",
    a: "In UAE and India, gratuity is anchored on Basic Salary (plus Dearness Allowance in India). In Pakistan, Standing Orders refer to wages last drawn though many private contracts define basic salary—check your appointment letter or contract.",
  },
  {
    q: "Do I get gratuity if I resign?",
    a: "In UAE, India (after 5 years), and Pakistan (under qualifying rules/contracts), resignation after meeting minimum service generally preserves full gratuity, whereas Saudi Labor Law Art. 85 reduces resignation payouts to 1/3 (2–5 yrs), 2/3 (5–10 yrs), or 100% (10+ yrs).",
  },
];

const ABOUT = (
  <>
    <h2>Gratuity Rules Across Pakistan, UAE, India &amp; Saudi Arabia</h2>
    <p>
      End-of-service gratuity rewards long-tenure employees with a lump sum upon leaving an organization. Because statutory daily-wage divisors, multi-tier multipliers, partial-year rounding rules, resignation reductions, and payout ceilings differ across countries, using a generic 1-line multiplier often misses real legal limits.
    </p>

    <h3>Country Rule Summary (Verify Contract &amp; Current Law)</h3>
    <table>
      <thead>
        <tr>
          <th>Jurisdiction</th>
          <th>Daily Wage</th>
          <th>Service Rate</th>
          <th>Part Year &amp; Cap</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Pakistan (Standing Orders)</td><td>Wage ÷ 30</td><td>30 days/year</td><td>&gt;6 mo counts as 1 yr</td></tr>
        <tr><td>UAE (Decree-Law 33)</td><td>(Basic × 12) ÷ 365</td><td>21d (≤5y) · 30d (&gt;5y)</td><td>Pro-rata; 24-month cap</td></tr>
        <tr><td>India (Gratuity Act)</td><td>(Basic+DA) ÷ 26</td><td>15 days/year</td><td>&gt;6 mo rounds up; statutory ceiling</td></tr>
        <tr><td>Saudi Arabia (EOSB)</td><td>Wage ÷ 30</td><td>15d (≤5y) · 30d (&gt;5y)</td><td>Pro-rata; scaled on resignation</td></tr>
      </tbody>
    </table>

    <h3>Worked Example (Pakistan 6 Years 7 Months on 60,000)</h3>
    <p>
      With 6 years and 7 months of service under Pakistan&apos;s &gt;6-month rule, counted years round up to <strong>7 years</strong>. At <code>60,000 ÷ 30 = 2,000/day</code> × 30 days × 7 years, estimated gratuity equals <strong>PKR 420,000</strong>. Ready to plan what to do with your lump sum? Model retirement corpus growth in <a href="https://retire-goals.netlify.app/">Retirement &amp; Goals</a> or check salary taxes in <a href="https://pk-tax.netlify.app/">PK Tax</a>.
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
