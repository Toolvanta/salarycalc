import { pageMetadata, type Faq } from "#shared/seo";
import { ToolPage, type Step } from "#shared/ui";
import { site } from "../../site.config";
import { Tool } from "./Tool";

const SLUG = "salary-slip-generator";
export const metadata = pageMetadata(site, SLUG);

const STEPS: Step[] = [
  {
    title: "Fill employer details and employee header fields",
    text: "Enter company details (or reuse Business Profile) alongside Employee ID, designation, department, bank/CNIC, and pay period.",
  },
  {
    title: "Set working days and paid days for pro-rata pay",
    text: "Earnings scale automatically by Paid Days ÷ Working Days whenever an employee starts mid-month or takes unpaid leave.",
  },
  {
    title: "Add editable earning and deduction rows",
    text: "Enter Basic Salary, allowances, overtime, tax, Provident Fund, EOBI, or loan deductions—or load common presets with one click.",
  },
  {
    title: "Download PDF or batch-generate team payslips",
    text: "Review net pay in figures and words (warning automatically if deductions exceed earnings), download PDF, or run Batch CSV → ZIP.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What should a salary slip include?",
    a: "A standard payslip shows employer name and address, pay period, employee name, ID, designation, department, working days vs paid days, itemized earnings and deductions, gross total, total deductions, and net pay in figures and words.",
  },
  {
    q: "How do I calculate pro-rata salary for days worked?",
    a: "Divide monthly earnings by total working days in the month and multiply by paid days: Pro-Rata Earning = Monthly Amount × (Paid Days / Working Days). This generator applies that factor automatically to earning rows.",
  },
  {
    q: "Which deductions appear on a payslip?",
    a: "Common deductions include monthly withholding income tax, employee Provident Fund (PF) contribution, EOBI employee share, salary loan/advance recovery, and unpaid leave deductions.",
  },
  {
    q: "Can I make payslips for many employees at once?",
    a: "Yes. Open Batch CSV → ZIP at the top, paste your payroll CSV rows (Name, Designation, Basic, Allowance, Tax, Pay Period), and generate one clean PDF per employee in a single ZIP download.",
  },
  {
    q: "Is a self-made payslip valid for a bank?",
    a: "For business owners, freelancers, or small firms issuing formal company-letterhead salary slips, adding company NTN/address, bank transfer details, and authorized signature makes slips clear and verifiable alongside matching bank statement credits.",
  },
];

const ABOUT = (
  <>
    <h2>Payslip Anatomy, Pro-Rata Calculation &amp; Batch Payroll Slips</h2>
    <p>
      Small companies and startups need accurate, clean salary slips without paying per-seat HR SaaS fees or uploading confidential employee CNIC and bank records to third-party servers. Everything in this payslip maker processes locally in memory inside your browser.
    </p>

    <h3>Pro-Rata Days &amp; Net Pay Formula</h3>
    <ul>
      <li><strong>Pro-Rata Earning:</strong> <code>Base Monthly Earning × (Paid Days / Working Days)</code></li>
      <li><strong>Net Pay:</strong> <code>Σ Pro-Rata Earnings − Σ Deductions</code></li>
    </ul>
    <p>
      For statutory Pakistan FBR income tax slabs or mandatory EOBI/Provident Fund rules, compute exact monthly figures first using <a href="https://pk-tax.netlify.app/">PK Tax</a> or <a href="https://pkeveryday.netlify.app/payslip-with-eobi-and-pf/">PK Everyday Statutory Payslip</a> and paste them into the editable deduction lines here.
    </p>

    <h3>Team Payroll Without Server Uploads</h3>
    <p>
      Use <strong>Batch CSV → ZIP</strong> to generate an entire monthly run of individual employee PDFs in seconds, complete with net pay spelled out in words and your saved company logo.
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
