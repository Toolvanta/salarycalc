import type { SiteConfig } from "#shared/seo";

// Project #16 · Money & Business · local: http://localhost:4186
// Set ready: true on a tool once it is built; only ready tools go in the menu and sitemap.
export const site: SiteConfig = {
  name: "Salary, HR and Work Tools",
  tagline: "Free Salary, HR and Work Tools tools that run in your browser",
  description: "Salary, HR and Work Tools for employees, HR staff and freelancers: Provident fund calculator, Gratuity calculator, Salary slip generator, Overtime pay calculator, Leave encashment calculator, Overseas salary converter, Gulf cost of living comparison, Salary negotiation calculator, Notice period end date calculator, Salary hike percentage calculator, Meeting cost calculator, Work hours timesheet, Invoice due date calculator, Gantt chart maker (simple), Income tax on salary calculator, UAE end-of-service calculator, Working days calculator (Pakistan), Upwork/Fiverr fee calculator. Free tools that run in your browser — your files never leave your device.",
  url: "https://toolvanta-salarycalc.netlify.app",
  theme: { accent: "#7beac0" },
  tools: [
    { slug: "", name: "Provident fund calculator", description: "Provident fund calculator — Balance at retirement. Free, private and works in your browser; nothing is uploaded." },
    {
      slug: "gratuity-calculator",
      name: "Gratuity calculator",
      h1: "Gratuity Calculator Pakistan – Also UAE, India & KSA",
      description:
        "Calculate end-of-service gratuity under Pakistan labour law from joining and leaving dates, or switch to UAE, India, Saudi rules or your own terms. Runs in your browser.",
      intro:
        "Compute end-of-service gratuity from joining and leaving dates with Pakistan Standing Orders (>6 month rounding), UAE 21/30-day & 2-year cap, India 15/26, and Saudi EOSB tiers.",
      keywords: ["gratuity calculator","gratuity calculator pakistan","uae gratuity calculator","end of service benefits calculator"],
      related: ["salary-hike-percentage-calculator","overtime-pay-calculator","salary-slip-generator"],
      lastModified: "2026-12-03",
      ready: true,
    },
    {
      slug: "salary-slip-generator",
      name: "Salary slip generator",
      h1: "Salary Slip Generator – Free Payslip Template PDF",
      description:
        "Make salary slips with earnings, deductions, paid days and net pay in words. Download a PDF or batch-create payslips for your team, all in your browser.",
      intro:
        "Build itemized salary slips with employee ID, pro-rata paid days, editable allowances and deductions, net pay in words, and CSV batch ZIP export.",
      keywords: ["payslip generator","salary slip generator","salary slip template pdf","employee payslip batch csv"],
      related: ["overtime-pay-calculator","salary-hike-percentage-calculator","gratuity-calculator"],
      lastModified: "2026-12-03",
      ready: true,
    },
    {
      slug: "overtime-pay-calculator",
      name: "Overtime pay calculator",
      h1: "Overtime Pay Calculator – Time and a Half & Double",
      description:
        "Calculate overtime pay from an hourly rate or monthly salary with 1.5x, 2x and holiday rates, timesheets and Pakistan, UAE or US rules. Runs in your browser.",
      intro:
        "Compute regular, overtime, holiday, and night-shift pay from hourly rates or monthly divisors (173.33 / 208 / 240h) using daily/weekly timesheet rules.",
      keywords: ["overtime calculator","overtime pay calculator","time and a half calculator","pakistan factories act overtime"],
      related: ["salary-slip-generator","salary-hike-percentage-calculator","gratuity-calculator"],
      lastModified: "2026-12-03",
      ready: true,
    },
    { slug: "leave-encashment-calculator", name: "Leave encashment calculator", description: "Leave encashment calculator — Unused leave to cash. Free, private and works in your browser; nothing is uploaded." },
    { slug: "overseas-salary-converter", name: "Overseas salary converter", description: "Overseas salary converter — To PKR after living costs. Free, private and works in your browser; nothing is uploaded." },
    { slug: "gulf-cost-of-living-comparison", name: "Gulf cost of living comparison", description: "Gulf cost of living comparison — City vs city. Free, private and works in your browser; nothing is uploaded." },
    { slug: "salary-negotiation-calculator", name: "Salary negotiation calculator", description: "Salary negotiation calculator — Raise targets. Free, private and works in your browser; nothing is uploaded." },
    { slug: "notice-period-end-date-calculator", name: "Notice period end date calculator", description: "Notice period end date calculator — Last working day. Free, private and works in your browser; nothing is uploaded." },
    {
      slug: "salary-hike-percentage-calculator",
      name: "Salary hike percentage calculator",
      h1: "Salary Hike Percentage Calculator – Raise %, Arrears",
      description:
        "Calculate your new salary after an increment, the raise percentage, arrears for back-dated raises and whether your raise beats inflation. Runs in your browser.",
      intro:
        "Find raise %, new monthly or yearly salary, real after-inflation gain, back-dated arrears, team payroll CSV increments, and multi-year raise vs inflation projections.",
      keywords: ["increment calculator","salary hike percentage calculator","salary arrears calculator","real raise after inflation"],
      related: ["gratuity-calculator","overtime-pay-calculator","salary-slip-generator"],
      lastModified: "2026-12-03",
      ready: true,
    },
    { slug: "meeting-cost-calculator", name: "Meeting cost calculator", description: "Meeting cost calculator — Salary cost of meetings. Free, private and works in your browser; nothing is uploaded." },
    { slug: "work-hours-timesheet", name: "Work hours timesheet", description: "Work hours timesheet — Weekly hours and pay. Free, private and works in your browser; nothing is uploaded." },
    { slug: "invoice-due-date-calculator", name: "Invoice due date calculator", description: "Invoice due date calculator — Net 15/30/60. Free, private and works in your browser; nothing is uploaded." },
    { slug: "gantt-chart-maker-simple", name: "Gantt chart maker (simple)", description: "Gantt chart maker (simple) — Quick project timelines. Free, private and works in your browser; nothing is uploaded." },
    { slug: "income-tax-on-salary-calculator", name: "Income tax on salary calculator", description: "Income tax on salary calculator — Current FBR slabs, monthly and yearly. Free, private and works in your browser; nothing is uploaded." },
    { slug: "uae-end-of-service-calculator", name: "UAE end-of-service calculator", description: "UAE end-of-service calculator — Gratuity under UAE labour law. Free, private and works in your browser; nothing is uploaded." },
    { slug: "working-days-calculator-pakistan", name: "Working days calculator (Pakistan)", description: "Working days calculator (Pakistan) — With public holidays. Free, private and works in your browser; nothing is uploaded." },
    { slug: "upwork-fiverr-fee-calculator", name: "Upwork/Fiverr fee calculator", description: "Upwork/Fiverr fee calculator — What you actually receive. Free, private and works in your browser; nothing is uploaded." },
  ],
  navGroups: [
    {
      "label": "Pay & benefits",
      "slugs": [
        "",
        "gratuity-calculator",
        "salary-slip-generator",
        "overtime-pay-calculator",
        "leave-encashment-calculator",
        "salary-negotiation-calculator",
        "salary-hike-percentage-calculator",
        "income-tax-on-salary-calculator",
        "uae-end-of-service-calculator"
      ]
    },
    {
      "label": "Abroad & freelance",
      "slugs": [
        "overseas-salary-converter",
        "gulf-cost-of-living-comparison",
        "upwork-fiverr-fee-calculator"
      ]
    },
    {
      "label": "Work planning",
      "slugs": [
        "notice-period-end-date-calculator",
        "meeting-cost-calculator",
        "work-hours-timesheet",
        "invoice-due-date-calculator",
        "gantt-chart-maker-simple",
        "working-days-calculator-pakistan"
      ]
    }
  ],
};
