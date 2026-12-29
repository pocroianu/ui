import { useState } from "react";
import * as UI from "../src/index.js";

const ron = { style: "currency", currency: "RON", maximumFractionDigits: 0 } as const;
const money = (value: number) => UI.formatNumber(value, "ro-RO", ron);

const SNIPPETS = {
  charts: `import { LineChart, BarChart } from "@pocroianu/ui";

<LineChart
  label="Savings balance by year"
  labels={years}
  series={[
    { label: "Balance", values: balance, area: true },
    { label: "Paid in", values: paidIn, dashed: true },
  ]}
  reference={{ label: "Goal", value: 100000 }}
  format={formatRon}
/>

<BarChart
  stacked
  label="Yearly growth"
  labels={years}
  series={[
    { label: "Deposits", values: deposits },
    { label: "Interest", values: interest },
  ]}
  format={formatRon}
/>`,
  scenarios: `import { ScenarioComparison } from "@pocroianu/ui";

<ScenarioComparison
  label="Salary offers"
  baselineId={baselineId}
  onBaselineChange={setBaselineId}
  metrics={[
    {
      key: "net",
      label: "Monthly net",
      options: { style: "currency", currency: "RON" },
      better: "higher",
      showPercent: true,
    },
  ]}
  scenarios={[
    { id: "now", label: "Current", values: { net: 7020 } },
    { id: "offer", label: "Offer A", values: { net: 8190 } },
  ]}
/>`,
  tables: `import { DataTable, Meter } from "@pocroianu/ui";

<DataTable
  label="Yearly savings"
  rows={rows}
  getRowKey={(row) => row.year}
  columns={[
    { key: "year", header: "Year", rowHeader: true, cell: (r) => r.year },
    {
      key: "balance",
      header: "Balance",
      align: "end",
      sort: (r) => r.balance,
      cell: (r) => formatRon(r.balance),
    },
  ]}
/>`,
  forms: `import { TextField, SelectField, StepperField, CheckboxField } from "@pocroianu/ui";

<TextField
  label="Email"
  type="email"
  value={email}
  onChange={setEmail}
  error={emailError}
/>

<SelectField
  label="Currency"
  value={currency}
  onChange={setCurrency}
  options={[
    { value: "RON", label: "Romanian leu" },
    { value: "EUR", label: "Euro" },
  ]}
/>

<StepperField label="Dependents" value={count} onChange={setCount} max={20} />`,
};

function Band({
  id,
  title,
  copy,
  alt,
  file,
  code,
  children,
}: {
  id: string;
  title: string;
  copy: string;
  alt?: boolean;
  file: string;
  code: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={"pg-band" + (alt ? " pg-band-alt" : "")}>
      <div className="pui-wrap">
        <div className="pg-band-head">
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
        <div className="pg-specimen">
          <div className="pg-preview">{children}</div>
          <UI.CodeBlock filename={file} code={code} />
        </div>
      </div>
    </section>
  );
}

// Deposits arrive monthly. Interest compounds monthly at a twelfth of the annual rate.
function project(monthly: number, rate: number, years: number) {
  let balance = 0;
  return Array.from({ length: years }, (_, i) => {
    const start = balance;
    for (let month = 0; month < 12; month++) balance = (balance + monthly) * (1 + rate / 1200);
    return {
      year: i + 1,
      deposits: monthly * 12,
      interest: balance - start - monthly * 12,
      paidIn: monthly * 12 * (i + 1),
      balance,
    };
  });
}

function offer(gross: number) {
  const net = gross * 0.65 * 0.9;
  return { gross, net, withheld: gross - net, cost: gross * 1.0225 };
}

const OFFERS = [
  { id: "current", label: "Current", ...offer(12000) },
  { id: "raise", label: "With a raise", ...offer(13500) },
  { id: "part-time", label: "Four days", ...offer(9600) },
];

export function Planning() {
  const [monthly, setMonthly] = useState(500);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(12);
  const [view, setView] = useState<"balance" | "growth">("balance");
  const [baselineId, setBaselineId] = useState("current");
  const [email, setEmail] = useState("ana@");
  const [currency, setCurrency] = useState("RON");
  const [dependents, setDependents] = useState(1);
  const [agreed, setAgreed] = useState(true);

  const rows = project(monthly, rate, years);
  const labels = rows.map((r) => "Year " + r.year);
  const final = rows[rows.length - 1];
  const validEmail = /^\S+@\S+\.\S+$/.test(email);

  return (
    <>
      <Band
        id="charts"
        alt
        title="Charts"
        copy="Hover, tap or use the arrow keys to read any year."
        file="Charts.tsx"
        code={SNIPPETS.charts}
      >
        <div className="pg-fields">
          <UI.SelectField
            label="Monthly deposit"
            value={monthly}
            onChange={setMonthly}
            options={[250, 500, 1000, 1500].map((value) => ({ value, label: money(value) }))}
          />
          <UI.SelectField
            label="Annual interest"
            value={rate}
            onChange={setRate}
            options={[0, 3, 5, 7].map((value) => ({ value, label: value + "%" }))}
          />
          <UI.StepperField
            label="Years"
            value={years}
            onChange={setYears}
            min={1}
            max={40}
            decreaseLabel="One year less"
            increaseLabel="One year more"
          />
        </div>
        <div className="pg-row">
          <UI.SegmentedControl
            label="Chart"
            value={view}
            onChange={setView}
            options={[
              { label: "Balance", value: "balance" },
              { label: "Yearly growth", value: "growth" },
            ]}
          />
        </div>
        {view === "balance" ? (
          <UI.LineChart
            label="Savings balance by year"
            labels={labels}
            format={money}
            series={[
              { label: "Balance", values: rows.map((r) => r.balance), area: true },
              { label: "Paid in", values: rows.map((r) => r.paidIn), dashed: true },
            ]}
            reference={{ label: "Goal", value: 100000 }}
          />
        ) : (
          <UI.BarChart
            stacked
            label="Deposits and interest by year"
            labels={labels}
            format={money}
            series={[
              { label: "Deposits", values: rows.map((r) => r.deposits) },
              { label: "Interest", values: rows.map((r) => r.interest) },
            ]}
          />
        )}
      </Band>

      <Band
        id="tables"
        title="Responsive tables"
        copy="The same projection as figures. Rows stack when space runs out."
        file="Schedule.tsx"
        code={SNIPPETS.tables}
      >
        <UI.DataTable
          label="Yearly savings"
          rows={rows.slice(-6)}
          getRowKey={(r) => r.year}
          columns={[
            {
              key: "year",
              header: "Year",
              rowHeader: true,
              cell: (r) => "Year " + r.year,
              sort: (r) => r.year,
            },
            {
              key: "interest",
              header: "Interest",
              align: "end",
              cell: (r) => money(r.interest),
              sort: (r) => r.interest,
            },
            {
              key: "balance",
              header: "Balance",
              align: "end",
              cell: (r) => money(r.balance),
              sort: (r) => r.balance,
            },
            {
              key: "share",
              header: "Of final balance",
              align: "end",
              cell: (r) => (
                <div className="pg-share">
                  <UI.Meter
                    size="sm"
                    label="Share of final balance"
                    value={r.balance}
                    max={final.balance}
                    valueText={UI.formatPercent(r.balance / final.balance)}
                  />
                  {UI.formatPercent(r.balance / final.balance, "ro-RO", {
                    maximumFractionDigits: 0,
                  })}
                </div>
              ),
            },
          ]}
        />
      </Band>

      <Band
        id="scenarios"
        alt
        title="Scenario comparison"
        copy="Change the baseline and every difference follows."
        file="Scenarios.tsx"
        code={SNIPPETS.scenarios}
      >
        <UI.ScenarioComparison
          label="Salary scenarios"
          baselineId={baselineId}
          onBaselineChange={setBaselineId}
          metrics={[
            {
              key: "net",
              label: "Monthly net",
              options: ron,
              better: "higher",
              showPercent: true,
            },
            { key: "gross", label: "Gross salary", options: ron },
            { key: "withheld", label: "Contributions and tax", options: ron },
            { key: "cost", label: "Employer cost", options: ron, better: "lower" },
          ]}
          scenarios={OFFERS.map(({ id, label, ...values }) => ({ id, label, values }))}
        />
      </Band>

      <Band
        id="forms"
        title="Form controls"
        copy="Labels, hints and errors stay connected to their inputs."
        file="Forms.tsx"
        code={SNIPPETS.forms}
      >
        <UI.TextField
          label="Email"
          type="email"
          autoComplete="off"
          hint="Used only in this example"
          value={email}
          onChange={setEmail}
          error={validEmail ? undefined : "Enter an address such as ana@example.com."}
        />
        <div className="pg-fields">
          <UI.SelectField
            label="Currency"
            value={currency}
            onChange={setCurrency}
            options={[
              { value: "RON", label: "Romanian leu" },
              { value: "EUR", label: "Euro" },
            ]}
          />
          <UI.StepperField
            label="Dependents"
            value={dependents}
            onChange={setDependents}
            max={20}
            decreaseLabel="Remove a dependent"
            increaseLabel="Add a dependent"
          />
        </div>
        <UI.CheckboxField
          label="Include meal vouchers"
          description="Adds the monthly voucher value to the estimate"
          checked={agreed}
          onCheckedChange={setAgreed}
        />
      </Band>
    </>
  );
}
