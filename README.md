# Salary, HR and Work Tools (toolvanta-salarycalc.netlify.app)

Salary, HR and Work Tools is a free site of pay and work calculators for Pakistani employees, HR and payroll staff, overseas workers in the Gulf and freelancers: gratuity, payslips, overtime, increments, income tax, provident fund and working days. Every calculation runs in the browser, so salaries and employee lists never leave the device. This README is the build prompt: an AI agent given only this file should be able to finish the site to a high standard.

## 1. Project at a glance

| Item | Detail |
|---|---|
| Folder | `.` (repo root) |
| Live URL | https://toolvanta-salarycalc.netlify.app |
| Category | D. Money & Business |
| Sister projects | Money Planner (`apps/moneycalc`, toolvanta-moneycalc.netlify.app), Shop Calculators (`apps/shopcalc`, toolvanta-shopcalc.netlify.app) |
| Local dev port | 4186 (`npm run dev`, http://localhost:4186) |
| Tools ready | 4 of 18 finished, 14 coming soon |
| Audience 1: salaried employees | Office and factory staff in Karachi, Lahore, Islamabad and Sialkot who want to check their payslip, take-home after tax, a raise percentage or what they are owed on leaving. |
| Audience 2: HR and payroll staff in small firms | The one person at a 20 to 200 employee company who makes payslips in Excel, works out gratuity and leave encashment for a resigning employee, and answers "how much tax will be cut?" every July. |
| Audience 3: overseas Pakistanis and job seekers abroad | Workers in Dubai, Riyadh and Doha (or weighing an offer there) comparing a Gulf salary with a Pakistani one after living costs, and checking UAE end-of-service benefits. |
| Audience 4: freelancers | Developers, designers and writers on Upwork and Fiverr who need to know what reaches their Pakistani bank account after platform and withdrawal fees, and who track hours and invoice terms. |
| One-line promise | Know exactly what you will be paid, from payslip to gratuity, without sharing your salary with anyone. |

## 2. Prompt for the AI agent

You are building Salary, HR and Work Tools, a free browser-only website at toolvanta-salarycalc.netlify.app, part of a monorepo of Next.js static-export sites on Netlify. The folder is `.` (repo root); shared packages are `@tools/ui`, `@tools/seo` and `@tools/core`.

**Product goal.** Answer every money question about a job: what is my take-home after income tax, what gratuity or end-of-service benefit am I owed, what will my payslip show, is my overtime paid correctly, what is my raise worth after inflation, when is my last working day, and what does a freelancer actually receive. Results must be explained step by step, printable for a meeting with HR, and correct for Pakistan first, then the UAE and Saudi Arabia.

**Users.** Employees checking pay, HR staff preparing payslips and final settlements, overseas workers comparing offers, and freelancers. They often come from a Google search on a phone, angry or worried about a number, and need a calm, exact answer.

**Standard to beat.** Competitors are news-site tax calculators that show one figure for one tax year, payroll software that needs an account and a subscription, and spreadsheet templates passed around HR WhatsApp groups. Beat them with a guided step-by-step flow, a visible formula and source for every number, multi-country rules where relevant, a printable statement and complete privacy.

**Hard constraints.**

- Browser only: no server, no uploads, no database, no paid API, no live currency or tax feeds. Tax slabs, contribution rates, fees and holiday lists come from one dated data file.
- Next.js static export; page files are server components, tools are client islands.
- English plus 10 locales (es, pt, fr, de, ru, ar, ur, hi, id, zh), per section 6.
- Identity from section 5: Epilogue and Raleway, brand `#9F1239`, the wizard layout and the perforated payslip stub.
- SEO per sections 7 and 8; quality per section 9.
- Never invent tax slabs, contribution rates, platform fees or holiday dates. Every such value is "to verify before launch" with its official source type, stored with a `lastChecked` date and shown on the page.

**Order of work.**

1. Apply the identity and the wizard shell used by every tool.
2. Upgrade the 4 finished tools (section 3 "Upgrades").
3. Build the Income tax on salary calculator and the Provident fund calculator first, then the rest in the build order in section 3.
4. Add locales in the rollout order in section 6.
5. Complete SEO, two blog posts, Lighthouse and the section 10 checklist.

When this README and the code disagree about an existing feature, the code wins and the README must be corrected.

## 3. Tools and features

| Tool | Route | Status | Priority |
|---|---|---|---|
| Provident fund calculator | `/` | Coming soon | P1 |
| Gratuity calculator | `/gratuity-calculator/` | Finished | P1 |
| Salary slip generator | `/salary-slip-generator/` | Finished | P1 |
| Overtime pay calculator | `/overtime-pay-calculator/` | Finished | P2 |
| Leave encashment calculator | `/leave-encashment-calculator/` | Coming soon | P2 |
| Overseas salary converter | `/overseas-salary-converter/` | Coming soon | P2 |
| Gulf cost of living comparison | `/gulf-cost-of-living-comparison/` | Coming soon | P3 |
| Salary negotiation calculator | `/salary-negotiation-calculator/` | Coming soon | P3 |
| Notice period end date calculator | `/notice-period-end-date-calculator/` | Coming soon | P2 |
| Salary hike percentage calculator | `/salary-hike-percentage-calculator/` | Finished | P1 |
| Meeting cost calculator | `/meeting-cost-calculator/` | Coming soon | P3 |
| Work hours timesheet | `/work-hours-timesheet/` | Coming soon | P2 |
| Invoice due date calculator | `/invoice-due-date-calculator/` | Coming soon | P3 |
| Gantt chart maker (simple) | `/gantt-chart-maker-simple/` | Coming soon | P3 |
| Income tax on salary calculator | `/income-tax-on-salary-calculator/` | Coming soon | P1 |
| UAE end-of-service calculator | `/uae-end-of-service-calculator/` | Coming soon | P1 |
| Working days calculator (Pakistan) | `/working-days-calculator-pakistan/` | Coming soon | P2 |
| Upwork/Fiverr fee calculator | `/upwork-fiverr-fee-calculator/` | Coming soon | P1 |

Existing code lives in `lib/salarylab` (gratuity, overtime, increments) and `lib/receiptdesk` (payslip documents, history and PDF). `site.config.ts` still has `theme.accent: "#7beac0"`; change it to `#9F1239`. The home route `/` is the Provident fund calculator slot.

### Gratuity calculator (`/gratuity-calculator/`), Finished

Existing features:

- Country presets: Pakistan (Standing Orders), UAE Labour Law (21/30 days), India (Payment of Gratuity Act 1972), Saudi Arabia (Labor Law EOSB) and Custom; every factor stays editable.
- Last monthly basic or qualifying wage; service by joining and leaving dates (exact years, months, days) or manual years, months (0 to 11) and days (0 to 30). Saudi only: termination or end of contract versus resignation.
- Customize panel: daily wage formula (wage / 30, wage / 26, wage x 12 / 365); rounding (part year over 6 months counts as a year, exact pro-rata, completed years only); days per year for the first 5 years and after; minimum service; cap in months of salary; fixed currency cap.
- Preset values currently in code: Pakistan 30 days a year with over-6-months rounding; UAE 21 then 30 days, wage x 12 / 365, cap 24 months; India 15/26 days, 5-year minimum, ceiling 2,000,000; Saudi 15 then 30 days with the resignation scale (under 2 years 0%, 2 to 5 one third, 5 to 10 two thirds, 10 or more full).
- Outputs: estimated gratuity, exact service and counted years, daily wage, resignation percentage, tier breakdown table.
- "Not yet eligible" and "Statutory cap applied" banners, a source and as-of note per preset, validation for dates and ranges.
- Share link with all inputs, Print, Reset.

Upgrades:

1. Move every preset value into `lib/data/labour-rules.ts` with `source` (for example "Federal Decree-Law, as published by the UAE Ministry of Human Resources and Emiratisation") and `lastChecked`; all preset values are to verify before launch, including the ones already in code.
2. Turn the page into the wizard (section 4): Step 1 country, Step 2 service dates, Step 3 wage, Step 4 result stub.
3. Add a "final settlement" summary that pulls leave encashment and the last month's pro-rata salary into one printable statement.
4. Add a Pakistan provincial note: which law applies to which establishment (Standing Orders, provincial ordinances) as verified text, not as a guess.
5. Show a plain explanation of each step ("5 years 7 months counts as 6 years because the part year is over 6 months").
6. Add a link to the new UAE end-of-service calculator for the full UAE case, and keep the UAE preset here for quick checks.

### Salary slip generator (`/salary-slip-generator/`), Finished

Existing features:

- Employer and employee blocks, payslip number (default `PAY-0001`), date, free-text pay period, currency (default PKR), employee ID, designation, department, optional bank or CNIC field.
- Working days (1 to 31, default 26) and paid days; earnings pro-rated by paid / working days, deductions not; validation that paid days do not exceed working days.
- Editable earnings and deduction rows starting with Basic salary, House rent allowance and Income tax; "Common PK presets" adds Conveyance / Medical allowance and Provident Fund / EOBI rows.
- Preview with total earnings, total deductions, net pay and net pay in words (crore / lakh for PKR, INR, RS and BDT; international otherwise; "Minus" for negatives). Warning when deductions exceed earnings. Note that FBR, EOBI and PF figures are not calculated here.
- Download PDF (A4 or US Letter, selectable text, logo, optional payment QR from a link or Raast IBAN, amount in words, notes) and Print Preview. The PDF is simpler than the screen preview (no template style, signature image or ID/designation/department header).
- Templates Classic, Modern accent, Compact; Urdu/EN labels checkbox for the on-screen preview.
- Batch CSV to ZIP: Employee Name, Designation, Basic Salary, Allowance, Income Tax, Pay Period; `payslip-batch.zip` with PDFs `PAY-B001` onward (plain comma splitting).
- Draft autosave after 450 ms to `invoice-and-billing:draft:{kind}`; History in IndexedDB `make_bills_v1` with a localStorage copy of the latest 80; status selector, search, duplicate, delete, Register CSV; saved clients (100) and items (150) under `make-bills:` keys.
- Business Profile (name, address, NTN/STRN, bank or IBAN, logo, signature downscaled to 420 px and about 280 KB). Export and Import JSON with clear errors.

Upgrades:

1. Make the PDF match the screen: template style, signature, and the employee ID, designation and department header.
2. Connect the Income tax row to the Income tax on salary calculator: an "Estimate tax" button fills the monthly withholding from the verified slab file, clearly labelled as an estimate.
3. Use a proper CSV parser for batch mode so quoted fields with commas work, and add optional columns for paid days and extra allowances.
4. Move storage to `salarycalc:` prefixed keys with a one-time migration from the `invoice-and-billing:` and `make-bills:` keys, and drop invoice-only statuses (sent, accepted, rejected) from payslip history.
5. Add a year-to-date column (earnings, tax) computed from saved payslips of the same employee.
6. Put Urdu labels into the PDF too, using an embedded Urdu font subset loaded only when the checkbox is on.

### Overtime pay calculator (`/overtime-pay-calculator/`), Finished

Existing features:

- Presets: Pakistan Factories Act (2x, over 9 h/day or 48 h/week), US FLSA (1.5x over 40 h/week), UAE Labour Law (1.25x, 1.5x holiday or night), India Factories Act (2x), Custom; all editable.
- Pay basis: hourly rate, or monthly salary divided by 173.33, 208 or 240 hours.
- Overtime multiplier, holiday hours with their own multiplier, night premium 0 to 200%.
- Direct mode: regular and OT hours to total pay, OT and holiday pay, regular pay, effective and OT hourly rates.
- 7-day timesheet mode: Monday to Sunday hours (0 to 24), daily and weekly thresholds without double counting; default 9, 9, 9, 9, 9, 6, 0.
- Formula: rate x regular + rate x multiplier x OT + rate x holiday multiplier x holiday hours. Source and as-of note per preset; validation messages.
- Share link (timesheet cells not included), Print, Reset.

Upgrades:

1. Put the daily timesheet into the share link and add a monthly view (4 or 5 weeks).
2. Move preset values to the dated rules file; all are to verify before launch against the Factories Act text, the UAE Federal Decree-Law and the US Department of Labor.
3. Add a Ramadan reduced-hours option where the user sets the reduced daily threshold (no assumed number).
4. Add "send hours to Work hours timesheet" and "add overtime to payslip" buttons.
5. Show a weekly bar chart of regular versus overtime hours per day.

### Salary hike percentage calculator (`/salary-hike-percentage-calculator/`), Finished

Existing features:

- Monthly or yearly basis; current salary; calculate from raise %, raise amount or new salary.
- Promotion bump (-99% to 200%) compounded on the raise, annual inflation, back-dated arrears months (0 to 36), projection horizon (0 to 50 years).
- Results: new salary, change in amount and percent, equivalent monthly or yearly increase, real raise = (1 + raise) / (1 + inflation) - 1 with "Beat inflation" or "Fell behind inflation", arrears = monthly increase x months. Pay-cut banner when negative.
- Projection bars for 10 years, table and CSV `salary-increment-projection.csv`.
- Team Payroll CSV tab: Name, Current Salary, optional raise %; skips bad rows; new payroll, current payroll, budget increase and table. Sample CSV.
- Share link (not the team CSV), Print, Reset. Validation for salary, raise, inflation and horizon.

Upgrades:

1. Add after-tax view: the raise in take-home terms using the Income tax on salary calculator's verified slabs, since a raise can move a salary into a higher slab.
2. Add a CSV download for the team payroll result and a per-department filter.
3. Link the inflation field to the sister Inflation impact calculator (PKR) on moneycalc for historical CPI.
4. Show the arrears as a month-by-month table for payroll entry.
5. Add a "compare two offers" mode (current job with raise versus new offer) that feeds the Salary negotiation calculator.

### Provident fund calculator (`/`), Coming soon

- **Default flow (wizard):** Step 1 basic salary and contribution percentages; Step 2 years of service and expected yearly raise; Step 3 profit rate on the fund; Step 4 result stub with the projected balance at retirement or leaving.
- **Inputs and controls:** basic salary (PKR per month, 0 to 10,000,000); employee contribution (% of basic, 0 to 20, user-entered from the company policy); employer contribution (% of basic, 0 to 20); current fund balance; years to retirement or leaving (0 to 45); yearly raise (%, 0 to 50); fund profit rate (%, -10 to 30, user-entered from the trust's annual statement); contribution timing (monthly); withdrawal or loan taken (amount and month).
- **Outputs:** balance at the end, split into own contributions, employer contributions and profit; yearly table; line chart; "what if you leave at year N" table with vesting if the user sets a vesting schedule. CSV, Print, share link.
- **Advanced options:** vesting schedule (years and percent, user-entered), profit compounding monthly or yearly, Islamic (profit-sharing) fund note, Voluntary Pension Scheme comparison with a user-entered return.
- **Validation and edge cases:** contribution above the rule cap in the data file (warn), negative profit years, loan larger than balance, 0 years, very large salaries, raise and profit both 0.
- **Presets and examples:** "Bank officer, Rs 120,000 basic, 25 years", "Textile mill supervisor, Rs 60,000 basic, 10 years", "Leaving after 3 years".
- **Formula or method:** monthly future value of a growing contribution stream plus compound profit on the opening balance. Tax treatment of employer contributions and of withdrawals, and any exempt limits, are to verify before launch against the Income Tax Ordinance 2001 and FBR guidance as published; EOBI is a separate scheme and its contribution rates are to verify before launch against the EOBI official notification.
- **Privacy note:** inputs stay in the browser; saved in `salarycalc:provident-fund:v1` with Reset.

### Leave encashment calculator (`/leave-encashment-calculator/`), Coming soon

- **Default flow:** enter unused leave days, monthly salary and the company's divisor; see the encashment amount.
- **Inputs and controls:** salary basis (basic only, or gross, as the policy says); monthly amount (PKR); unused earned leave days (0 to 365); divisor (30, 26, or calendar days in the month; user choice); cap on encashable days (optional); leave type (earned, casual, sick: only earned is usually encashable, the user decides).
- **Outputs:** per-day rate, encashable days, amount, and a statement line for the final settlement. Copy, Print, send to Gratuity final settlement.
- **Advanced options:** accrual calculator (days earned per month, days taken, carry-forward cap) to work out the unused balance; tax note that encashment is part of taxable salary, to verify before launch with FBR guidance.
- **Validation and edge cases:** more days than accrued, zero salary, fractional days (half days), cap lower than 0.
- **Presets and examples:** "Resigning after 4 years with 38 days saved", "Year-end encashment of 10 days".
- **Formula or method:** amount = (salary / divisor) x encashable days. Statutory leave entitlement under the Factories Act, Shops and Establishments ordinances and UAE law is to verify before launch from the official texts; until verified, the tool only uses the user's policy figures.
- **Privacy note:** nothing stored beyond `salarycalc:leave:v1` autosave.

### Overseas salary converter (`/overseas-salary-converter/`), Coming soon

- **Default flow:** enter a monthly salary in AED, SAR, QAR or another currency, the exchange rate and your monthly living costs abroad; see what is left to send home in PKR.
- **Inputs and controls:** currency (AED, SAR, QAR, OMR, KWD, BHD, GBP, USD, EUR, CAD, AUD); gross monthly salary; allowances (housing, transport) and whether provided in kind; monthly costs abroad (rent, food, transport, phone, other); remittance fee per transfer and transfers per month; exchange rate (user-entered, with date field); PKR salary for comparison (optional).
- **Outputs:** savings per month in the foreign currency and PKR, savings per year, a comparison with the Pakistani salary ("You save Rs X more per month abroad"), a breakdown donut. Copy, Print, CSV, share link.
- **Advanced options:** annual flight home cost spread monthly, end-of-service benefit added per year (link to UAE end-of-service calculator), family visa costs line.
- **Validation and edge cases:** costs above salary, missing rate, rate entered the wrong way round (detect a likely inversion, such as 0.013 for AED to PKR, and offer to flip), zero transfers.
- **Presets and examples:** "Dubai, shared room in Deira", "Riyadh with company housing", "Doha family visa".
- **Formula or method:** monthly savings = salary + cash allowances - costs - fees; PKR = savings x user rate. No bundled exchange rates; the page links to the State Bank of Pakistan as the source type for reference rates.
- **Privacy note:** saved in `salarycalc:overseas:v1`.

### Gulf cost of living comparison (`/gulf-cost-of-living-comparison/`), Coming soon

- **Default flow:** choose two cities (for example Dubai and Riyadh, or Lahore and Doha); fill a short monthly basket for each; see which city leaves more of the same salary.
- **Inputs and controls:** city A and city B (labels); currency per city with a user-entered rate to a common currency; basket categories per city: rent (room, 1-bed, 2-bed), utilities, groceries, transport, school fees, phone and internet, eating out, other; household size (1 to 8).
- **Outputs:** total per city in both currencies, difference, salary needed in city B to match city A's lifestyle, category bars side by side. CSV, Print, share link.
- **Advanced options:** save named baskets; adjust a basket by household size with a user-set multiplier.
- **Validation and edge cases:** missing rate, blank categories (treated as 0 with a note), same city twice.
- **Presets and examples:** "Single worker sharing a room", "Family of four with school fees": presets fill labels only, not prices.
- **Formula or method:** sum of categories, converted at the user's rate. No bundled price data, because reliable free city price data with a clear licence is not available; if a dataset is added later it needs a named source, licence and date, to verify before launch.
- **Privacy note:** saved baskets in `salarycalc:col-baskets:v1`.

### Salary negotiation calculator (`/salary-negotiation-calculator/`), Coming soon

- **Default flow:** enter your current package and the offer; see the real raise including benefits, and a suggested counter range based on your own target.
- **Inputs and controls:** current monthly gross, benefits (fuel, medical, bonus months, PF employer share, car); offer with the same fields; target raise % (user choice); commute cost change; notice period buy-out.
- **Outputs:** total yearly package now and offered, real raise percent, counter offer amounts at your target and at 3 user-set steps, after-tax difference using verified slabs. Printable negotiation sheet.
- **Advanced options:** joining bonus amortised over 12 months; equity or ESOP as a user value with a risk discount the user sets.
- **Validation and edge cases:** offer lower than current (show plainly), missing benefits, bonus given as months.
- **Presets and examples:** "Software engineer, Lahore to Islamabad move", "Bank job with car versus cash".
- **Formula or method:** package arithmetic; no market salary data is bundled or claimed.
- **Privacy note:** saved in `salarycalc:negotiation:v1`.

### Notice period end date calculator (`/notice-period-end-date-calculator/`), Coming soon

- **Default flow:** enter the resignation date and the notice period; see the last working day on a calendar.
- **Inputs and controls:** resignation date; notice length (days, weeks or months); counting rule (calendar days, working days); weekend days (Sat-Sun, Fri-Sat, Sunday only); holidays (from the Working days calculator's verified list, editable); leave days to adjust against notice; start counting from the same day or next day.
- **Outputs:** last working day, number of working days, a month calendar with the notice span marked, an .ics file for the last day. Copy, Print.
- **Advanced options:** salary in lieu of notice (daily rate x days not served) feeding the final settlement.
- **Validation and edge cases:** month-end resignations (31 January plus one month), leap years, notice ending on a holiday (show both rules), resignation date in the past.
- **Presets and examples:** "One month notice from 15 March", "Three months notice for a manager", "Probation, 7 days".
- **Formula or method:** date arithmetic with `Temporal`-style helpers in `lib/dates.ts`; months added by calendar month with the end-of-month rule shown.
- **Privacy note:** nothing sensitive; autosave in `salarycalc:notice:v1`.

### Meeting cost calculator (`/meeting-cost-calculator/`), Coming soon

- **Default flow:** add attendees by role with monthly salary, set the duration; see what the meeting costs.
- **Inputs and controls:** attendees (role, count, monthly salary or hourly rate); monthly working hours divisor (173.33, 208, custom); duration (minutes); recurrence (once, weekly, daily standup); overhead multiplier (default 1.0, user-set).
- **Outputs:** cost per meeting, per month, per year; cost per minute; a live running counter mode for during the meeting. Copy text.
- **Advanced options:** prep time per attendee; currency choice.
- **Validation and edge cases:** zero attendees, very long durations, mixed hourly and monthly entries.
- **Presets and examples:** "Weekly 1-hour team meeting of 8", "Daily 15-minute standup of 6".
- **Formula or method:** sum of hourly rates x hours x recurrence.
- **Privacy note:** salaries never leave the browser; nothing saved unless ticked.

### Work hours timesheet (`/work-hours-timesheet/`), Coming soon

- **Default flow:** a weekly grid with in, out and break per day; total hours and pay appear as you type.
- **Inputs and controls:** week start date; per day: time in, time out, break minutes, overnight toggle; hourly rate; overtime rule (from the Overtime pay calculator presets or custom); employee name.
- **Outputs:** daily and weekly hours, regular and overtime split, pay; printable timesheet with signature lines; CSV.
- **Advanced options:** multiple weeks (up to 5), multiple employees, rounding to 5, 10 or 15 minutes, 12 or 24 hour clock.
- **Validation and edge cases:** out before in without overnight, breaks longer than shift, 24-hour shifts, daylight saving shifts in foreign locales.
- **Presets and examples:** "Shop assistant 10 am to 9 pm with 1 hour break", "Night guard 8 pm to 8 am".
- **Formula or method:** minutes worked = out - in - break; overtime by the chosen rule.
- **Privacy note:** saved in `salarycalc:timesheet:v1` with Reset and undo for deleted rows.

### Invoice due date calculator (`/invoice-due-date-calculator/`), Coming soon

- **Default flow:** enter the invoice date and terms such as Net 30; see the due date and days left.
- **Inputs and controls:** invoice date; terms (Net 7, 15, 30, 45, 60, 90, EOM, Net 30 EOM, custom days); early payment discount (for example 2/10 net 30, user-entered); weekend and holiday handling (move to next working day or not).
- **Outputs:** due date, discount deadline, days remaining or overdue; .ics reminder; copy line for an invoice.
- **Advanced options:** late fee as a user percent per month; list of invoices with status, saved locally.
- **Validation and edge cases:** EOM in February, invoice date in future, discount days beyond net days.
- **Presets and examples:** "Freelance invoice to a UK client, Net 14", "Distributor, Net 30 EOM".
- **Formula or method:** date arithmetic; discount value = amount x discount %.
- **Privacy note:** invoice list in `salarycalc:invoices:v1`.

### Gantt chart maker (simple) (`/gantt-chart-maker-simple/`), Coming soon

- **Default flow:** add tasks with start date and duration; a Gantt bar chart appears; export PNG.
- **Inputs and controls:** tasks (name, start, duration in working days, owner, colour from the theme palette, dependency on another task); project start; weekend rule; holidays.
- **Outputs:** Gantt chart (SVG), task table with end dates, critical path highlight. Export PNG, SVG, CSV, Print on A4 landscape, share link.
- **Advanced options:** milestones, progress percent per task, week or month zoom.
- **Validation and edge cases:** circular dependencies (refuse with the loop named), tasks before project start, 100 or more tasks (virtualised rows).
- **Presets and examples:** "Hiring a new employee: 6 tasks", "Office move plan".
- **Formula or method:** working-day scheduling with dependencies (topological sort).
- **Privacy note:** saved in `salarycalc:gantt:v1`; PNG export in a Web Worker with OffscreenCanvas.

### Income tax on salary calculator (`/income-tax-on-salary-calculator/`), Coming soon

- **Default flow (wizard):** Step 1 tax year; Step 2 monthly salary (gross taxable); Step 3 optional exemptions and credits; Step 4 result stub with monthly tax, yearly tax and take-home.
- **Inputs and controls:** tax year (select from verified years in the data file); monthly taxable salary or yearly (PKR); bonus and arrears (one-off amounts with the month); tax already deducted this year; eligible deductions and credits as listed in the data file for that year (for example donations, pension fund contributions) with user amounts; compare with previous tax year toggle.
- **Outputs:** yearly tax, monthly withholding, effective rate, marginal slab, take-home per month, the slab table with the user's position marked, comparison with the previous year, "tax on next Rs 10,000 raise". Copy, Print, PDF, share link.
- **Advanced options:** reverse mode (take-home to gross), mid-year joining (months employed), surcharge lines if the data file defines them for that year.
- **Validation and edge cases:** salary below the taxable threshold (zero tax, explained), very high incomes, negative entries, bonus month after the year end, a tax year not yet verified (hidden).
- **Presets and examples:** "Rs 100,000 a month", "Rs 250,000 a month with a July bonus", "New job from October".
- **Formula or method:** progressive slab tax for salaried individuals as set in the First Schedule of the Income Tax Ordinance 2001 as amended by each year's Finance Act, published by FBR. All slabs, rates, fixed amounts, thresholds and any surcharge are to verify before launch for each tax year, stored in `lib/data/pk-salary-tax.ts` with the Finance Act reference and `lastChecked`. Monthly withholding = (yearly tax - tax deducted so far) / months remaining, as the employer method commonly works; the method note is to verify against FBR guidance.
- **Privacy note:** salary never leaves the browser; saved in `salarycalc:income-tax:v1`.

### UAE end-of-service calculator (`/uae-end-of-service-calculator/`), Coming soon

- **Default flow (wizard):** Step 1 contract type and reason for leaving; Step 2 joining and last working dates; Step 3 last basic salary; Step 4 result stub with gratuity and the rule used.
- **Inputs and controls:** contract (as the data file lists for current law, plus "joined before the change" if verified); basic salary (AED); joining and leaving dates; unpaid leave days to deduct; reason (resignation, termination, end of contract); free zone choice (mainland, DIFC, ADGM) only where rules are verified; PKR rate for a converted view.
- **Outputs:** gratuity in AED and PKR, service counted, days per year applied per tier, cap applied or not, breakdown table, printable statement.
- **Advanced options:** DIFC employee workplace savings note, transition-date split for service before and after a law change if verified.
- **Validation and edge cases:** service under the minimum, unpaid leave larger than service, leaving date before joining, very high salaries hitting the cap.
- **Presets and examples:** "Sales executive, 4 years 3 months, AED 6,000 basic", "Engineer, 9 years, AED 15,000 basic".
- **Formula or method:** days per year by tier x daily basic wage, capped, as set in the UAE Federal Decree-Law on employment relations and its executive regulations published by the Ministry of Human Resources and Emiratisation; DIFC and ADGM rules from their own published employment laws. All values to verify before launch; reuse `lib/salarylab` gratuity code with a UAE rules object.
- **Privacy note:** saved in `salarycalc:uae-eos:v1`.

### Working days calculator (Pakistan) (`/working-days-calculator-pakistan/`), Coming soon

- **Default flow:** choose a month or a date range; see working days after weekends and Pakistani public holidays.
- **Inputs and controls:** start and end date; weekend pattern (Sunday only, Saturday and Sunday); public holidays from the data file with each one toggleable; province-specific holidays toggle; custom holidays; half days.
- **Outputs:** working days, weekend days, holidays in range with names, a month calendar, per-month table for a year. CSV, .ics, Print.
- **Advanced options:** per-day salary from a monthly salary (salary / working days), leave days to subtract.
- **Validation and edge cases:** end before start, ranges over several years, Islamic holidays whose dates depend on moon sighting (shown as "expected, to be confirmed" until the official notification).
- **Presets and examples:** "This month", "Ramadan month", "Financial year July to June".
- **Formula or method:** day counting. The holiday list per year is to verify before launch against the Cabinet Division notification for federal public holidays and provincial notifications; Islamic holidays are marked tentative until announced.
- **Privacy note:** custom holidays saved in `salarycalc:holidays:v1`.

### Upwork/Fiverr fee calculator (`/upwork-fiverr-fee-calculator/`), Coming soon

- **Default flow:** choose the platform, enter the job price; see what reaches your Pakistani bank account after platform fee, withdrawal fee and conversion.
- **Inputs and controls:** platform (Upwork, Fiverr, other custom); job price (USD); platform fee structure from the data file for that platform (editable); withdrawal method (bank wire, local bank transfer, Payoneer, as the data file lists) with fee; exchange rate (user-entered); bank charges; tax withholding on export remittances (user-entered, see method).
- **Outputs:** amount after platform fee, after withdrawal fee, in PKR, effective total fee percent, "price to charge to receive X". Table for 5 job sizes. Copy, CSV.
- **Advanced options:** connects cost, monthly subscription (if any) spread over jobs, client-side fees shown separately.
- **Validation and edge cases:** fee greater than price, zero price, rate inversion detection, minimum withdrawal amounts.
- **Presets and examples:** "USD 50 logo gig", "USD 2,000 monthly contract".
- **Formula or method:** sequential deductions. Platform fee percentages, fixed fees and withdrawal fees are to verify before launch from each platform's official fee page, saved with the page URL type ("platform help centre") and `lastChecked`. Tax treatment of IT export remittances in Pakistan is to verify before launch against FBR and State Bank of Pakistan published rules.
- **Privacy note:** saved in `salarycalc:freelance-fees:v1`.

### Build order

1. Income tax on salary calculator: highest demand every June and July; needs verified slab data.
2. Upwork/Fiverr fee calculator: strong demand, low effort once fees are verified.
3. UAE end-of-service calculator: reuses gratuity code.
4. Provident fund calculator: home slot, medium effort.
5. Working days calculator (Pakistan): holiday data each year.
6. Leave encashment calculator: low effort, completes the final settlement.
7. Notice period end date calculator: low effort.
8. Overseas salary converter, then Work hours timesheet.
9. Salary negotiation, Invoice due date, Meeting cost, Gulf cost of living, Gantt chart maker.

## 4. UI and UX

**Home page.** H1 "Salary and work calculators for Pakistan and the Gulf", a two-sentence intro, then the Provident fund wizard as the home tool. Below it, three named groups from `navGroups`: "Pay & benefits", "Abroad & freelance" and "Work planning", each a row of compact payslip-style tiles (title, one-line result, "Start" arrow). With 18 tools the groups are mandatory. Then a "Leaving a job?" strip linking gratuity, leave encashment and notice period in order, then sponsors, blog and FAQ.

**Tool page anatomy (wizard).**

1. Breadcrumb, H1, short intro.
2. Step rail: numbered steps across the top on desktop ("1 Country, 2 Service, 3 Wage, 4 Result"), a compact "Step 2 of 4" bar on mobile.
3. One step panel at a time with Back and Next; Next is disabled until required fields are valid, with the reason shown.
4. Result as a payslip stub: perforated top edge, the headline amount, the breakdown, then Print, PDF, Copy and Share.
5. "Show all steps" toggle for expert users that renders every step on one page (default for returning users, remembered).
6. Explainer with formula and source, "rules last checked" date, How to use, FAQ, related tools.
7. Sponsor list: sticky right column at 1024 px and wider; under the tool on mobile.

**States.**

- Empty: each tool opens with an example ("Example: Rs 85,000 basic, joined 3 March 2019") and a "Use my own numbers" button.
- Loading: the PDF and ZIP builders and the Gantt PNG exporter load on demand with a progress bar; batch payslips report "Building 12 of 40".
- Errors written for people: "Your leaving date is before your joining date", "This tax year is not checked yet, choose 2025-26 or later" (only if verified), "Paid days cannot be more than working days in the month".
- Success: the stub slides up with the amount and offers the next step ("Add leave encashment to this settlement", "Make a payslip with this salary").

**Mobile at 360 px.** One step per screen, large Next button fixed at the bottom above the safe area, date pickers native, numeric keyboards, stub tables collapse into label-value pairs.

**Accessibility (WCAG 2.2 AA).** Step rail is an ordered list with `aria-current="step"`; moving between steps moves focus to the step heading; errors are linked with `aria-describedby` and summarised at the top of the step; results announced in a live region; all actions keyboard reachable; focus ring 2 px `--tk-accent-2`.

**Autosave and reset.** Each tool autosaves to `salarycalc:<tool>:v1`; "Start over" clears the tool after confirmation; "Clear all saved data" on the privacy page. Payroll data (batch payslips, team CSV) is saved only when the user ticks "Keep on this device".

**Undo.** Removing a payslip row, team member, timesheet row or Gantt task shows an Undo snackbar for 6 seconds.

**Sharable URLs.** Calculator inputs in the query string, created on click; payroll lists and names are never put in URLs.

**Print styles.** Results print as a single A4 statement with employer-style header, inputs, steps and the rules source and date; navigation and sponsors hidden.

**Performance budget.** Under 150 KB gzip JS per tool route, LCP under 2.5 s on 4G, CLS under 0.1, INP under 200 ms. PDF, ZIP and chart code are dynamic imports; batch work runs in a Web Worker.

## 5. Visual identity

**Theme name and mood: "Payslip Burgundy".** Burgundy payslip with stone grey: the feel of a printed salary slip from a well-run company. Formal, precise, a little reassuring when the news is about money owed. Stone grey paper, burgundy headers and totals, slate-blue for links.

**Fonts.** Exactly two families:

| Role | Family | Weights | Use |
|---|---|---|---|
| Heading | Epilogue | 600 and 800 | H1, step titles, headline amounts |
| Body | Raleway | 400 and 600 | Body, labels, tables; with `font-variant-numeric: lining-nums tabular-nums` because Raleway defaults to old-style figures |

```ts
// app/fonts.ts
import { Epilogue, Raleway } from "next/font/google";

export const heading = Epilogue({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "800"],
  display: "swap",
  variable: "--font-heading",
});

export const body = Raleway({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-body",
});
```

Epilogue has `latin`, `latin-ext` and `vietnamese` but no Cyrillic, so Russian headings use Raleway 600.

**Colour tokens.**

| Token | Light | Dark | Use |
|---|---|---|---|
| `--tk-brand` | `#9F1239` | `#9F1239` | Step rail, primary buttons, stub header (fill) |
| `--tk-brand-ink` | `#FFFFFF` | `#FFFFFF` | Text on brand |
| `--tk-accent-2` | `#3F4D63` | `#93A4BF` | Slate links, focus ring, perforation dots |
| `--tk-bg` | `#F5F5F4` | `#1C1917` | Stone page |
| `--tk-surface` | `#FFFFFF` | `#292524` | Step panels, stub |
| `--tk-ink` | `#1C1917` | `#F5F5F4` | Body text |
| `--tk-muted` | `#57534E` | `#A8A29E` | Hints, units |
| `--tk-border` | `#D6D3D1` | `#44403C` | Hairlines |
| `--tk-success` | `#15803D` | `#4ADE80` | Eligible, beat inflation |
| `--tk-warning` | `#A16207` | `#FACC15` | Cap applied, rules not checked |
| `--tk-danger` | `#B42318` | `#F87171` | Errors, pay cut |

Measured with `node scripts/contrast.mjs`:

| Pair | Ratio |
|---|---|
| ink `#1C1917` on bg `#F5F5F4` | 16.03:1 |
| muted `#57534E` on bg `#F5F5F4` | 6.99:1 |
| accent-2 `#3F4D63` on bg `#F5F5F4` | 7.85:1 |
| accent-2 `#3F4D63` on surface `#FFFFFF` | 8.56:1 |
| brand-ink `#FFFFFF` on brand `#9F1239` | 8.02:1 |
| brand `#9F1239` on bg `#F5F5F4` (headline amounts) | 7.35:1 |
| success / warning / danger on light bg | 4.60 / 4.51 / 6.03:1 |
| Dark: ink `#F5F5F4` on bg `#1C1917` | 16.03:1 |
| Dark: muted `#A8A29E` on bg `#1C1917` | 6.93:1 |
| Dark: accent-2 `#93A4BF` on bg `#1C1917` | 6.91:1 |
| Dark: accent-2 `#93A4BF` on surface `#292524` | 6.00:1 |
| Dark: brand-ink `#FFFFFF` on brand `#9F1239` | 8.02:1 |
| Dark: success / warning / danger on bg | 10.04 / 11.42 / 6.32:1 |

`#9F1239` on the dark background is only 2.18:1, so in dark mode the brand is a fill only; headline amounts use `#FB7185` (6.50:1 on `#1C1917`). Warning and success in light mode sit just above 4.5:1, so they are always paired with an icon and a word, and never used for small text under 14 px.

**Layout: wizard.**

- **Header:** logo at the left with "Salary, HR and Work Tools" in Epilogue 800 (short form "SalaryCalc" under 400 px); a "All tools" button opens a sheet with the three groups; language switcher at the right as a labelled select ("English") with native names. A thin 3 px burgundy rule runs under the header like the top band of a payslip.
- **Home structure:** the home wizard in a centred 760 px column, then the three tool groups as tile rows, then the "Leaving a job?" strip.
- **Tool page grid:** 12-column grid; the step rail spans 8 columns, step panel 8 columns, the sponsor column 4 columns sticky on desktop.
- **Panels:** white surface, 1 px `--tk-border`, radius 4 px (crisp, document-like), a soft shadow `0 1px 2px rgba(28,25,23,.08)` only on the active step. Inputs radius 4 px with a burgundy bottom border on focus plus the slate focus ring.
- **Icons:** 2 px stroke, square caps, 20 px, document and calendar motifs; no filled icons.
- **Signature detail: the payslip stub.** Every result sits on a stub whose top edge is a row of punched perforation dots (radial gradient holes in `--tk-bg` across a slate dotted line) with a small folded corner at the top right. On print, the stub prints with a dashed "cut here" line. Neither sister uses perforations or folded corners.
- **Motion:** step transitions slide 16 px with fade over 200 ms; the stub rises 12 px over 240 ms; the step rail fills its progress line over 200 ms. All removed under `prefers-reduced-motion: reduce`.

**How this differs from its sisters.** Money Planner (moneycalc) is an ivory, serif, single stacked column with a brass coin edge, made for the home. Shop Calculators (shopcalc) is a dense charcoal and mustard console with a receipt tear for the shop counter. Salary, HR and Work Tools is the office document: stone grey and burgundy, one question per step, and a perforated payslip stub for every answer.

**Logo prompt.**

> A flat vector logo mark: a small payslip sheet with two short horizontal lines for text, folded diagonally so the folded part becomes an upward arrow pointing to the top right, burgundy #9F1239 sheet with a slate #3F4D63 fold shadow plane, on a stone #F5F5F4 square with 4 px rounded corners. Geometric, flat vector, 2 px equivalent stroke at 64 px, no gradients, no text, no numbers, centred with clear padding, readable at 16 px as a paper with an arrow.

Negative prompt: text, letters, currency symbols, coins, briefcase, people, handshake, 3D, gradient, glossy, shadow blur, photorealistic, clipart, thin lines that disappear at small sizes.

Variants:

- **Favicon:** sheet and arrow only, the two text lines removed, burgundy on white, 16 and 32 px.
- **Horizontal lockup:** mark at left, "Salary, HR and Work Tools" in Epilogue 800 `#1C1917`, with "SalaryCalc" short lockup for small spaces.
- **Dark mode:** sheet in `#FB7185`, fold in `#93A4BF`, on `#1C1917`.

Deliverables in `public/brand/`: `logo.svg`, `logo-horizontal.svg`, `logo-dark.svg`, `favicon.ico`, `apple-touch-icon.png` (180 by 180), `og-default.png` (1200 by 630).

## 6. Languages

English is at the root; 10 locales live under prefixes:

| Code | Language | Notes for this project |
|---|---|---|
| `ur` | Urdu | RTL, Noto Nastaliq Urdu with extra line height, lakh grouping for PKR, Urdu payslip labels |
| `ar` | Arabic | RTL, Noto Naskh Arabic, digit setting; UAE and Saudi workers |
| `hi` | Hindi | Noto Sans Devanagari, `en-IN` lakh grouping, India gratuity preset first |
| `id` | Indonesian | Indonesian workers in the Gulf; Gulf tools first |
| `es` | Spanish | Freelancer tools first |
| `pt` | Portuguese | Freelancer tools first |
| `fr` | French | Freelancer tools first |
| `de` | German | Freelancer tools first |
| `ru` | Russian | Headings fall back to Raleway (Epilogue lacks Cyrillic) |
| `zh` | Chinese (Simplified) | System font stack |

**Routing.** `app/[locale]/...` with `generateStaticParams`; English slugs kept in every locale (`/ar/uae-end-of-service-calculator/`); no automatic IP or browser-language redirect; a dismissible suggestion banner instead.

**Messages.** Typed JSON message files per locale; missing keys fall back to English and fail CI.

**Formatting.** `Intl.NumberFormat` for amounts and `Intl.DateTimeFormat` for every date (dates matter here: joining, leaving, notice). `ar` has an Arabic-Indic or Latin digits setting; `ur` uses lakh/crore grouping for PKR; `hi` uses `en-IN` lakh grouping. Date inputs stay ISO internally and display in the locale's format.

**RTL.** `dir="rtl"` for `ar` and `ur`, logical CSS properties, mirrored step-rail direction and Back/Next arrows, while charts, Gantt timelines, number inputs and date fields stay LTR.

**Fonts per script.** Arabic: Noto Naskh Arabic. Urdu: Noto Nastaliq Urdu with body line height 2.0 and step titles 1.8. Hindi: Noto Sans Devanagari. Chinese: system stack. Two families at most per locale.

**Localised content beyond words.**

| Tool | What changes per locale |
|---|---|
| Income tax on salary calculator | Pakistan rules only; other locales show a translated page with a clear "Pakistan tax" label |
| Gratuity calculator | Default preset: Pakistan for en and ur, UAE for ar, India for hi |
| UAE end-of-service calculator | AED first; PKR, INR, IDR conversion line by locale |
| Working days calculator (Pakistan) | Pakistani holidays only; holiday names translated |
| Salary slip generator | Label language, number words (Urdu, Hindi, Arabic), date format |
| Overseas salary converter | Home currency default: PKR (en, ur), INR (hi), IDR (id) |
| Upwork/Fiverr fee calculator | Local currency for the converted figure |
| Overtime pay calculator | Default preset per country of the locale where verified |

**Rollout order.** 1 `ur` (core audience, HR staff in Pakistan), 2 `ar` (Gulf employers and workers, end-of-service demand), 3 `hi` (gratuity and payslip searches with the same lakh habits), 4 `id` (large Gulf workforce), 5 `es`, 6 `pt` and 7 `fr` (freelancer fee searches), 8 `de`, 9 `ru`, 10 `zh`.

**SEO per locale.** Native title, description, H1, intro and FAQ; hreflang for 11 locales plus `x-default`; one sitemap per locale.

## 7. Technical SEO

- **Rendering:** static export; H1, intro, step list, explainer, FAQ and JSON-LD rendered at build time; the wizard is a client island that reads its default example from server-rendered props so the result is visible in HTML as an example.
- **URLs:** trailing slashes, lowercase, one canonical per page.
- **Robots and sitemap:** `robots.txt` allowing all with the sitemap URL; `sitemap.xml` with hreflang alternates and real `lastModified`; coming-soon tools are `noindex` and excluded.
- **Metadata:** Open Graph and Twitter cards; one generated OG image per tool (stone background, burgundy stub with perforations, tool name in Epilogue 800).
- **JSON-LD:** `WebSite` and `Organization` on home; `WebApplication` per tool (`applicationCategory: "BusinessApplication"`, free offer); `BreadcrumbList`; `FAQPage` only with a visible FAQ; `HowTo` on every wizard tool because the steps are shown.
- **Error pages:** custom 404 with tool search and the "Leaving a job?" links.
- **Performance:** `display: "swap"`, preload Epilogue 800 only; images AVIF or WebP with dimensions; PDF (`lib/receiptdesk`), JSZip, chart and Gantt export loaded on demand; batch payslip generation in a Web Worker.
- **Headers:** `netlify.toml` immutable caching for hashed assets, short HTML cache; CSP for a static site with GA4 after consent (`script-src 'self' https://www.googletagmanager.com`, `connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com`, `img-src 'self' data: blob:` for logos and QR codes), `frame-ancestors 'none'`, nosniff, strict referrer policy, Permissions-Policy off for camera, mic and geolocation.
- **Internal links:** related tools; the "Leaving a job?" hub chain; sister links to moneycalc (inflation, savings goal) and shopcalc (sales commission, staff salary advance tracker) through the shared catalog.
- **Monitoring:** Search Console and Bing verification files; Lighthouse CI thresholds 95 or more in all categories; link checker in CI; a CI check that fails when any rules file has a `lastChecked` older than 12 months.

## 8. On-page SEO

Character counts include spaces.

### Provident fund calculator (`/`)

- Intent: project provident fund balance. Keywords: provident fund calculator, pf calculator pakistan, provident fund balance at retirement, employer pf contribution.
- Title (47): `Provident Fund Calculator Pakistan - SalaryCalc`
- Description (149): `Project your provident fund balance at retirement or when you leave, from basic salary, both contributions, raises and fund profit. Free and private.`
- H1: Provident Fund Calculator
- Intro: Enter your basic salary and the contribution rates from your company policy to see what your fund could hold when you retire or leave. Profit and yearly raises are included. Every figure stays on your device.
- How to use: 1. Enter basic salary and contribution percentages. 2. Add years and expected raise. 3. Enter the fund's profit rate. 4. Read the balance and yearly table.
- FAQ: How is provident fund calculated? Is the employer share mine if I leave early? Is provident fund taxable? What profit rate should I use? Is EOBI the same as provident fund?
- Related: gratuity-calculator, salary-hike-percentage-calculator, income-tax-on-salary-calculator.

### Gratuity calculator (`/gratuity-calculator/`)

- Intent: calculate gratuity on leaving. Keywords: gratuity calculator pakistan, gratuity formula, end of service benefits calculator, gratuity calculator uae, gratuity for 5 years.
- Title (51): `Gratuity Calculator Pakistan, UAE, KSA - SalaryCalc`
- Description (152): `Work out end-of-service gratuity from joining and leaving dates under Pakistan, UAE, India or Saudi rules, or your own contract terms. Free and private.`
- H1: Gratuity Calculator
- Intro: Enter your dates and last basic salary to see the gratuity owed and each step of the calculation. Switch between countries or set your contract's terms. The rules source and date are shown.
- How to use: 1. Pick the country preset. 2. Enter joining and leaving dates. 3. Enter last basic wage. 4. Read the amount and breakdown.
- FAQ: How is gratuity calculated in Pakistan? Does 5 years 7 months count as 6? Do I get gratuity if I resign? Is gratuity on basic or gross salary? Is gratuity taxable?
- Related: leave-encashment-calculator, notice-period-end-date-calculator, uae-end-of-service-calculator.

### Salary slip generator (`/salary-slip-generator/`)

- Intent: make a payslip. Keywords: salary slip generator, payslip template pdf, salary slip format pakistan, payslip maker, salary slip in urdu.
- Title (52): `Salary Slip Generator: Free Payslip PDF - SalaryCalc`
- Description (155): `Make salary slips with earnings, deductions, paid days and net pay in words, then download a PDF or batch payslips for your team. Free and in your browser.`
- H1: Salary Slip Generator
- Intro: Fill in employer and employee details, earnings and deductions to get a clean payslip with net pay in words. Download a PDF or make a whole team's payslips from a CSV. Nothing is uploaded.
- How to use: 1. Add your business profile and logo. 2. Enter employee and pay period. 3. Add earnings and deductions. 4. Download the PDF.
- FAQ: What should a salary slip include? How do I show paid days? Can I make payslips for many employees at once? Can labels be in Urdu? Where is my data saved?
- Related: overtime-pay-calculator, income-tax-on-salary-calculator, salary-hike-percentage-calculator.

### Overtime pay calculator (`/overtime-pay-calculator/`)

- Intent: check overtime pay. Keywords: overtime calculator, overtime pay calculator pakistan, double overtime factories act, time and a half calculator, overtime rate from monthly salary.
- Title (49): `Overtime Pay Calculator: 1.5x and 2x - SalaryCalc`
- Description (149): `Calculate overtime pay from an hourly rate or monthly salary with 1.5x, 2x and holiday rates, a weekly timesheet and Pakistan, UAE or US rules. Free.`
- H1: Overtime Pay Calculator
- Intro: Enter your rate or monthly salary and your hours to see regular, overtime and holiday pay. Use a daily timesheet to split overtime by the day and week. Rules are editable.
- How to use: 1. Pick a preset. 2. Choose hourly or monthly pay. 3. Enter hours or the weekly timesheet. 4. Read the pay breakdown.
- FAQ: How is overtime calculated from monthly salary? What is the overtime rate in Pakistan? What does 173.33 hours mean? Is holiday work paid more?
- Related: work-hours-timesheet, salary-slip-generator, gratuity-calculator.

### Leave encashment calculator (`/leave-encashment-calculator/`)

- Intent: value unused leave. Keywords: leave encashment calculator, leave encashment formula, unused leave payment, earned leave encashment pakistan.
- Title (40): `Leave Encashment Calculator - SalaryCalc`
- Description (147): `Turn unused earned leave into a cash amount from your salary, the company's divisor and any cap. Add it to your final settlement. Free and private.`
- H1: Leave Encashment Calculator
- Intro: Enter your unused leave days and salary to see what the leave is worth in cash. Use your company's policy for the divisor and cap. Add the result to a final settlement statement.
- How to use: 1. Choose basic or gross. 2. Enter salary and unused days. 3. Choose the divisor. 4. Read the amount.
- FAQ: How is leave encashment calculated? Is it on basic or gross? Can casual leave be encashed? Is leave encashment taxable?
- Related: gratuity-calculator, notice-period-end-date-calculator, working-days-calculator-pakistan.

### Overseas salary converter (`/overseas-salary-converter/`)

- Intent: is the overseas job worth it. Keywords: dubai salary in pakistani rupees, saudi salary to pkr, overseas salary calculator, how much can I save in dubai.
- Title (47): `Overseas Salary to PKR After Costs - SalaryCalc`
- Description (153): `Convert a Gulf or overseas salary to Pakistani rupees after rent, food, transport and transfer fees, and compare it with a salary at home. Free, private.`
- H1: Overseas Salary Converter
- Intro: Enter the salary abroad, your monthly costs there and today's rate to see what you can send home. Compare it with a Pakistani salary. Rates are the ones you type.
- How to use: 1. Pick the currency. 2. Enter salary and allowances. 3. Add living costs. 4. Enter the rate and read the savings.
- FAQ: Is AED 5,000 a good salary in Dubai? How much can I save in Riyadh? Which exchange rate should I use? How do I compare with a job in Pakistan?
- Related: gulf-cost-of-living-comparison, uae-end-of-service-calculator, salary-negotiation-calculator.

### Gulf cost of living comparison (`/gulf-cost-of-living-comparison/`)

- Intent: compare city costs. Keywords: cost of living dubai vs riyadh, gulf cost of living comparison, cost of living doha for family, city cost comparison.
- Title (43): `Gulf Cost of Living Comparison - SalaryCalc`
- Description (150): `Compare monthly living costs between two Gulf or Pakistani cities with your own rent, food, school and transport figures. See the salary needed. Free.`
- H1: Gulf Cost of Living Comparison
- Intro: Fill in a monthly basket for two cities and see which leaves more of your salary. You set the prices, so it fits your family. The salary needed to match your lifestyle is shown.
- How to use: 1. Name two cities. 2. Fill each basket. 3. Enter exchange rates. 4. Compare totals.
- FAQ: Is Dubai more expensive than Riyadh? How do school fees change the picture? Why are there no built-in prices? Can I save my baskets?
- Related: overseas-salary-converter, salary-negotiation-calculator.

### Salary negotiation calculator (`/salary-negotiation-calculator/`)

- Intent: evaluate an offer and counter. Keywords: salary negotiation calculator, job offer comparison, counter offer calculator, salary increase on job change.
- Title (52): `Salary Negotiation and Offer Calculator - SalaryCalc`
- Description (149): `Compare your current package with a new offer including benefits and tax, see the real raise and plan a counter offer. Free and runs in your browser.`
- H1: Salary Negotiation Calculator
- Intro: Put your current package and the offer side by side, benefits included. See the real raise after tax. Plan a counter offer at the raise you want.
- How to use: 1. Enter the current package. 2. Enter the offer. 3. Set your target raise. 4. Print the sheet.
- FAQ: How much raise should I ask for when switching? How do I value fuel and medical? Is a joining bonus worth it? How does tax change the offer?
- Related: salary-hike-percentage-calculator, income-tax-on-salary-calculator, overseas-salary-converter.

### Notice period end date calculator (`/notice-period-end-date-calculator/`)

- Intent: find last working day. Keywords: notice period calculator, last working day calculator, one month notice end date, notice period in working days.
- Title (46): `Notice Period End Date Calculator - SalaryCalc`
- Description (146): `Find your last working day from the resignation date and notice period, in calendar or working days, with weekends and holidays. Free and private.`
- H1: Notice Period End Date Calculator
- Intro: Enter the date you resign and your notice period to see your last working day. Count in calendar or working days. Add it to your phone calendar.
- How to use: 1. Enter the resignation date. 2. Enter the notice length. 3. Choose the counting rule. 4. Read the date.
- FAQ: Does notice start the same day? What if notice ends on a holiday? How is one month counted from 31 January? Can I pay instead of serving notice?
- Related: leave-encashment-calculator, gratuity-calculator, working-days-calculator-pakistan.

### Salary hike percentage calculator (`/salary-hike-percentage-calculator/`)

- Intent: raise percent and arrears. Keywords: increment calculator, salary hike percentage, salary increase calculator, arrears calculator, real raise after inflation.
- Title (47): `Salary Hike Percentage and Arrears - SalaryCalc`
- Description (149): `Find your new salary after an increment, the raise percentage, arrears for back-dated raises and whether the raise beats inflation. Free and private.`
- H1: Salary Hike Percentage Calculator
- Intro: Enter your salary and the raise as a percent, amount or new salary. See arrears for back-dated months and whether you beat inflation. Project the next years too.
- How to use: 1. Enter current salary. 2. Enter the raise. 3. Add inflation and arrears months. 4. Read the results and projection.
- FAQ: How do I calculate salary increment percentage? How are arrears calculated? Did my raise beat inflation? How do I apply raises to a whole team?
- Related: gratuity-calculator, overtime-pay-calculator, salary-slip-generator.

### Meeting cost calculator (`/meeting-cost-calculator/`)

- Intent: cost of a meeting. Keywords: meeting cost calculator, cost of meetings, salary cost of meeting, standup meeting cost.
- Title (36): `Meeting Cost Calculator - SalaryCalc`
- Description (145): `See what a meeting costs in salary time by role, length and how often it repeats, per meeting and per year. Run a live counter. Free and private.`
- H1: Meeting Cost Calculator
- Intro: Add who attends and their salary to see what a meeting costs each time and each year. Run the live counter during the meeting. Salaries stay on your device.
- How to use: 1. Add attendees by role. 2. Set length. 3. Set how often. 4. Read the cost.
- FAQ: How is meeting cost calculated? Should I include overhead? What does a daily standup cost a year? Is my salary data saved?
- Related: work-hours-timesheet, gantt-chart-maker-simple.

### Work hours timesheet (`/work-hours-timesheet/`)

- Intent: total weekly hours and pay. Keywords: timesheet calculator, work hours calculator, weekly hours and pay, time card calculator.
- Title (44): `Work Hours Timesheet Calculator - SalaryCalc`
- Description (154): `Track time in, time out and breaks for each day, total weekly hours and overtime, and work out pay. Print a timesheet with signature lines. Free, private.`
- H1: Work Hours Timesheet
- Intro: Enter in and out times for each day to total your hours and pay. Overtime is split out by your chosen rule. Print it for signing.
- How to use: 1. Set the week. 2. Enter times and breaks. 3. Add hourly rate. 4. Print or download.
- FAQ: How do I calculate hours worked with a break? How do night shifts work? Can I round to 15 minutes? Can I track several employees?
- Related: overtime-pay-calculator, salary-slip-generator, meeting-cost-calculator.

### Invoice due date calculator (`/invoice-due-date-calculator/`)

- Intent: payment due date. Keywords: invoice due date calculator, net 30 due date, 2/10 net 30 calculator, payment terms calculator.
- Title (40): `Invoice Due Date Calculator - SalaryCalc`
- Description (146): `Find the due date for Net 15, 30, 60 or EOM terms, the early payment discount deadline and days left or overdue. Add a reminder. Free and private.`
- H1: Invoice Due Date Calculator
- Intro: Enter the invoice date and payment terms to see the due date. Early payment discounts and month-end terms are handled. Add a calendar reminder.
- How to use: 1. Enter invoice date. 2. Pick terms. 3. Add a discount if any. 4. Read the dates.
- FAQ: What does Net 30 mean? What is Net 30 EOM? How does 2/10 net 30 work? Does a weekend move the due date?
- Related: upwork-fiverr-fee-calculator, work-hours-timesheet.

### Gantt chart maker (simple) (`/gantt-chart-maker-simple/`)

- Intent: quick project timeline. Keywords: simple gantt chart maker, free gantt chart online, project timeline maker, gantt chart png.
- Title (44): `Simple Gantt Chart Maker Online - SalaryCalc`
- Description (148): `Make a simple Gantt chart from tasks, dates and dependencies, then export a PNG, SVG or CSV. No sign-up, nothing uploaded. Free and in your browser.`
- H1: Simple Gantt Chart Maker
- Intro: Add tasks with start dates and lengths to draw a Gantt chart. Link tasks that depend on each other. Export it for a report.
- How to use: 1. Add tasks. 2. Set dates and dependencies. 3. Adjust zoom. 4. Export.
- FAQ: How do I make a Gantt chart quickly? Can tasks depend on each other? Can I skip weekends? Which formats can I export?
- Related: meeting-cost-calculator, working-days-calculator-pakistan.

### Income tax on salary calculator (`/income-tax-on-salary-calculator/`)

- Intent: tax on salary in Pakistan. Keywords: salary tax calculator pakistan, income tax calculator pakistan, monthly tax on salary, fbr tax slabs salary, take home salary pakistan.
- Title (50): `Salary Income Tax Calculator Pakistan - SalaryCalc`
- Description (150): `Work out monthly and yearly income tax on your salary from the verified FBR slabs for the tax year, with take-home pay and the slab you fall in. Free.`
- H1: Income Tax on Salary Calculator (Pakistan)
- Intro: Choose the tax year and enter your salary to see yearly tax, monthly deduction and take-home pay. The slab table shows where you fall. The Finance Act source and check date are shown.
- How to use: 1. Pick the tax year. 2. Enter monthly salary. 3. Add bonus or tax already paid. 4. Read tax and take-home.
- FAQ: How much tax is cut from my salary? What are the slabs this year? Is my bonus taxed differently? What if I joined mid-year? Why does my payslip show a different figure?
- Related: salary-slip-generator, salary-hike-percentage-calculator, provident fund calculator on the home page.

### UAE end-of-service calculator (`/uae-end-of-service-calculator/`)

- Intent: UAE gratuity. Keywords: uae gratuity calculator, end of service calculator uae, gratuity calculation uae labour law, dubai gratuity on resignation.
- Title (51): `UAE End of Service Gratuity Calculator - SalaryCalc`
- Description (153): `Calculate UAE end-of-service gratuity from your dates and basic salary under UAE labour law, with the cap, unpaid leave and a PKR view. Free and private.`
- H1: UAE End-of-Service Calculator
- Intro: Enter your joining and leaving dates and last basic salary to see the gratuity owed in AED. The rule for each period is shown. See the amount in PKR too.
- How to use: 1. Choose contract and reason. 2. Enter dates. 3. Enter basic salary. 4. Read gratuity and breakdown.
- FAQ: How is gratuity calculated in the UAE? Is gratuity on basic salary only? Do I get gratuity if I resign? Does unpaid leave reduce it? Is there a cap?
- Related: gratuity-calculator, overseas-salary-converter, gulf-cost-of-living-comparison.

### Working days calculator (Pakistan) (`/working-days-calculator-pakistan/`)

- Intent: count working days. Keywords: working days calculator pakistan, public holidays pakistan, working days in month, business days calculator.
- Title (45): `Working Days Calculator Pakistan - SalaryCalc`
- Description (154): `Count working days between two dates in Pakistan after weekends and public holidays, with a calendar and per-day salary. Holidays dated and sourced. Free.`
- H1: Working Days Calculator (Pakistan)
- Intro: Pick a month or a date range to count working days after weekends and Pakistani public holidays. Each holiday is listed and can be switched off. Islamic holidays are marked until confirmed.
- How to use: 1. Choose dates. 2. Pick the weekend pattern. 3. Check holidays. 4. Read the count.
- FAQ: How many working days are in this month? Which public holidays are included? Why is Eid marked as expected? How do I work out per-day salary?
- Related: notice-period-end-date-calculator, leave-encashment-calculator, gantt-chart-maker-simple.

### Upwork/Fiverr fee calculator (`/upwork-fiverr-fee-calculator/`)

- Intent: freelancer take-home. Keywords: upwork fee calculator, fiverr fee calculator, fiverr to pakistan bank, upwork withdrawal fee pakistan, freelancer earnings after fees.
- Title (45): `Upwork and Fiverr Fee Calculator - SalaryCalc`
- Description (154): `See what you receive from an Upwork or Fiverr job after platform fees, withdrawal fees and conversion to PKR, and what to charge to get your target. Free.`
- H1: Upwork and Fiverr Fee Calculator
- Intro: Enter the job price to see each fee taken and what reaches your bank in rupees. Fees come from a dated, checked list. Work backwards from what you want to receive.
- How to use: 1. Pick the platform. 2. Enter the price. 3. Choose the withdrawal method and rate. 4. Read the take-home.
- FAQ: How much does Fiverr take? What are Upwork's fees? What is the cheapest way to withdraw to Pakistan? Is freelance income taxed in Pakistan?
- Related: invoice-due-date-calculator, overseas-salary-converter, work-hours-timesheet.

### Site pages

| Page | Title | Description |
|---|---|---|
| Home | `Salary, HR and Work Tools for Pakistan - SalaryCalc` (51) | `Free salary and HR calculators for Pakistan and the Gulf: income tax, gratuity, payslips, overtime, provident fund and freelancer fees. Private, in browser.` (156) |
| About | `About SalaryCalc - Who Builds It and Why` (40) | `SalaryCalc is built by Shoaib Arif as free, private pay and HR calculators for Pakistani employees, HR staff and freelancers. Nothing you type is uploaded.` (155) |
| Contact | `Contact SalaryCalc - Email and Profiles` (39) | `Email the person who builds SalaryCalc or reach him on GitHub and LinkedIn. Report an outdated tax slab, a wrong labour rule or a bug in any calculator.` (152) |
| Privacy | `Privacy Policy - SalaryCalc` (27) | `How SalaryCalc treats your salary and payroll data: all calculations stay in your browser, saved items use localStorage, and analytics need your consent.` (153) |
| Cookies | `Cookie and Storage Policy - SalaryCalc` (38) | `Every cookie and storage key SalaryCalc uses, what it keeps, for how long, and how to clear saved payslips, timesheets and payroll lists from your device.` (154) |
| Sponsors | `Sponsor SalaryCalc - Reach Employees and HR Teams` (49) | `Place your brand beside free salary and HR tools used by Pakistani employees, HR teams and freelancers. See how sponsor slots work and how to ask about one.` (156) |

### Blog outlines

**1. `/blog/final-settlement-pakistan-gratuity-leave-notice/`**

- Angle: what an employee leaving a Karachi company after 6 years should check on the final settlement, worked through with the gratuity, leave encashment and notice tools.
- Sections: what goes into a final settlement; gratuity with the over-6-months rule; leave encashment by policy; last working day and pay in lieu; PF and EOBI as separate claims; a worked example; common mistakes (gross instead of basic, missing leave days); FAQ.
- Links: gratuity-calculator, leave-encashment-calculator, notice-period-end-date-calculator, the tax post, and moneycalc's savings goal planner as a sister link.
- Verify first: Standing Orders text and the provincial law applicability, EOBI rules, tax treatment of gratuity and encashment from FBR sources.

**2. `/blog/salary-tax-pakistan-what-changes-this-year/`**

- Angle: a salaried person in Lahore compares last year's and this year's tax on the same salary, with a screenshot of the comparison table.
- Sections: how slab tax works (marginal, not on the whole salary); this year's slabs from the Finance Act; monthly deduction method; bonus month effect; checking a payslip; common mistakes; FAQ.
- Links: income-tax-on-salary-calculator, salary-slip-generator, salary-hike-percentage-calculator, the final settlement post, and shopcalc's staff salary advance tracker as a sister link.
- Verify first: the Finance Act slabs for both years from FBR's published text, the withholding method, and the date checked.

## 9. Quality bar: not vibe coded

**Writing.**

- No em dashes or en dashes anywhere, including JSON-LD, OG text and PDFs.
- None of the banned phrases from `docs/PROJECT_RULES.md` ("unlock", "seamless", "elevate", "delve", "robust", "in today's fast-paced world" and the rest).
- No fake testimonials, "used by 10,000 HR teams" claims or unsourced statistics; no "average salary in Dubai" figures.
- Plain, exact HR voice with real cases: "joined 3 March 2019, left 30 September 2025", "Rs 85,000 basic", "AED 6,000 basic in Sharjah", "a Sialkot factory on a 9-hour day".
- Every legal or tax statement names its source type and check date; the site never says "you are entitled to" without "under the rule shown, check your contract".

**Design.**

- No gradient hero, no stock photos of handshakes or offices, no emoji, no lorem ipsum.
- No default component-library look: custom step rail, crisp 4 px radii, perforated stub.
- 8 px spacing scale with 4 px for dense payslip tables.
- Real empty states with an example loaded.

**Code.**

- TypeScript strict.
- Pure functions in `lib/` (`lib/salarylab`, `lib/tax`, `lib/pf`, `lib/dates`, `lib/fees`) with unit tests using worked examples: 5 years 7 months gratuity, Saudi resignation at 4 years, a month-end notice period, an EOM invoice in February, a tax case at a slab boundary (with verified slabs), overtime with both daily and weekly thresholds, and edge cases (zero, negative, leap day, huge salary).
- One shared wizard component in the app, not a copy per tool.
- No dead code; the invoice-only parts of `lib/receiptdesk` not used by payslips removed after storage migration.
- `node scripts/check-bundle.mjs` passes.

**Accuracy.**

- Each formula has a test and a source comment.
- Tax slabs, labour rules, contribution rates, platform fees and holiday lists live in dated data files under `lib/data/` with `lastChecked`, shown on each page ("Rules last checked 1 July 2026"). Unverified years or countries are hidden, never estimated.

## 10. Definition of done

- [ ] All 18 tools finished and `ready: true`, built from the specs in section 3.
- [ ] Upgrades for the 4 finished tools done or ticketed with a reason.
- [ ] Tax slabs, labour rules, PF and EOBI notes, platform fees and holiday lists verified with sources and `lastChecked` dates.
- [ ] `theme.accent` set to `#9F1239`; Epilogue and Raleway, tokens, wizard layout and payslip stub applied.
- [ ] Logo files in `public/brand/` (svg, horizontal, dark, favicon.ico, apple-touch-icon 180, og 1200x630).
- [ ] 11 locales live with native metadata and FAQ; RTL checked in `ar` and `ur`; lakh grouping in `ur` and `hi`.
- [ ] hreflang plus `x-default`, locale sitemaps, robots.txt, canonicals, noindex for any unfinished tool.
- [ ] JSON-LD validated, including `HowTo` on wizard tools.
- [ ] Custom 404 with tool search.
- [ ] Accessibility: keyboard and screen reader pass through every wizard; axe with no serious issues; contrast table still true.
- [ ] Unit tests pass; bundle check passes.
- [ ] Lighthouse 95 or more in all categories on home and three tool pages, mobile.
- [ ] Legal pages (privacy, cookies, terms, disclaimer covering tax and labour law), about, contact, sponsors and the sponsor list on every tool page.
- [ ] Two blog posts published with verified facts.
- [ ] Deployed to https://toolvanta-salarycalc.netlify.app with Search Console and Bing verified.
