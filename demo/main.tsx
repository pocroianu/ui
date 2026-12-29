import { createRoot } from "react-dom/client";
import { useState } from "react";
import * as UI from "../src/index.js";
import "../src/styles/tokens.css";
import "../src/styles/components.css";
import "./demo.css";
import { StageHero } from "./StageHero.js";
import { Planning } from "./Planning.js";

const money = (value: number) =>
  UI.formatCurrency(Math.round(value), "RON", "ro-RO", {
    maximumFractionDigits: 0,
  });

const SNIPPETS = {
  metrics: `import { AnimatedNumber, MetricStrip, StatCard, Badge } from "@pocroianu/ui";

<MetricStrip>
  <StatCard
    label="Net take-home"
    value={<AnimatedNumber instant value={7020} format={formatRon} />}
    delta="58.5%"
    tone="positive"
    context="After CAS, CASS and tax"
  />
  <StatCard
    label="Total employer cost"
    value={<AnimatedNumber instant value={12270} format={formatRon} />}
    tone="accent"
    context="Includes 2.25% CAM"
  />
</MetricStrip>`,
  controls: `import { NumberSliderInput, Switch, ResultComparison } from "@pocroianu/ui";

<NumberSliderInput
  label="Monthly gross"
  value={gross}
  onChange={setGross}
  min={4000}
  max={30000}
  step={500}
  suffix="RON"
  showBounds
  presets={[8000, 12000, 18000]}
/>

<Switch
  label="Include meal vouchers"
  description="Adds 800 RON tax-advantaged allowance"
  checked={vouchers}
  onCheckedChange={setVouchers}
/>

<ResultComparison
  label="Monthly net"
  value={net}
  baseline={baseline}
  onBaselineChange={setBaseline}
  options={{ style: "currency", currency: "RON" }}
/>`,
  breakdowns: `import { BreakdownBar, BreakdownList, BreakdownRow } from "@pocroianu/ui";

<BreakdownBar
  items={[
    { label: "Net salary", value: net },
    { label: "CAS pension", value: cas },
    { label: "CASS health", value: cass },
    { label: "Income tax", value: tax },
  ]}
  format={formatRon}
/>

<BreakdownList>
  <BreakdownRow label="Gross salary" value={formatRon(gross)} />
  <BreakdownRow label="Social contributions" value={formatRon(cas + cass)} emphasis="subtotal" />
  <BreakdownRow label="Net take-home" value={formatRon(net)} emphasis="total" />
</BreakdownList>`,
  overlays: `import { Button, Card, CardHeader, CardTitle, CardContent, Tooltip, Dialog } from "@pocroianu/ui";

<Card>
  <CardHeader>
    <CardTitle>Export summary</CardTitle>
  </CardHeader>
  <CardContent>
    <Button variant="primary" onClick={() => setOpen(true)}>
      Open export dialog
    </Button>
  </CardContent>
</Card>`,
};

function Playground() {
  const [installCopied, setInstallCopied] = useState(false);
  const [demoGross, setDemoGross] = useState(12000);
  const [vouchers, setVouchers] = useState(true);
  const [locale, setLocale] = useState<"ro-RO" | "en-US">("ro-RO");
  const [baseline, setBaseline] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const voucherValue = vouchers ? 800 : 0;
  const cas = demoGross * 0.25;
  const cass = demoGross * 0.1;
  const tax = (demoGross - cas - cass) * 0.1;
  const net = demoGross - cas - cass - tax + voucherValue;
  const employerCost = demoGross * 1.0225 + voucherValue;

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText("npm install github:pocroianu/ui");
      setInstallCopied(true);
      window.setTimeout(() => setInstallCopied(false), 1800);
    } catch {
      setInstallCopied(false);
    }
  }

  return (
    <UI.AppShell
      header={
        <UI.Header
          brand={
            <a className="demo-brand" href="#top">
              <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
                <rect width="32" height="32" rx="8" fill="var(--pui-accent)" />
                <path
                  d="M9 23V16M16 23V12M23 23V8"
                  stroke="var(--pui-on-accent)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Pocroianu UI</span>
            </a>
          }
          nav={
            <>
              <a href="#figures">Figures</a>
              <a href="#controls">Controls</a>
              <a href="#breakdowns">Breakdowns</a>
              <a href="#charts">Charts</a>
              <a href="#tables">Tables</a>
              <a href="#scenarios">Scenarios</a>
              <a href="#forms">Forms</a>
              <a href="#overlays">Overlays</a>
              <a href="https://github.com/pocroianu/ui" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </>
          }
          actions={<UI.ThemeToggle />}
        />
      }
      footer={
        <UI.Footer>
          <span>Geani Pocroianu</span>
          <div className="pg-footer-links">
            <a href="https://pocroianu.net/">Home</a>
            <a href="https://github.com/pocroianu/ui">Source</a>
            <a href="https://github.com/pocroianu/ui/blob/main/LICENSE">MIT License</a>
          </div>
        </UI.Footer>
      }
    >
      <section id="top" className="demo-hero">
        <div className="pui-wrap demo-hero-grid">
          <div className="demo-hero-copy">
            <h1>Calculator primitives, ready to ship.</h1>
            <p className="demo-hero-lead">
              React and Preact components for calculators. Try localized inputs, live financial
              figures and light or dark themes.
            </p>
            <div className="demo-hero-actions">
              <UI.Button
                variant="primary"
                size="lg"
                onClick={() =>
                  document
                    .getElementById("figures")
                    ?.scrollIntoView({
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "instant"
                        : "smooth",
                    })
                }
              >
                Browse components
              </UI.Button>
              <div className="demo-install-pill">
                <span>npm install github:pocroianu/ui</span>
                <UI.Button variant="secondary" size="sm" onClick={copyInstall}>
                  {installCopied ? "Copied" : "Copy"}
                </UI.Button>
              </div>
            </div>
          </div>

          <StageHero />
        </div>
      </section>

      <section id="figures" className="pg-band">
        <div className="pui-wrap">
          <div className="pg-band-head">
            <h2>Financial figures</h2>
            <p>Spring-interpolated numbers, flat metric strips, and semantic badges.</p>
          </div>
          <div className="pg-specimen">
            <div className="pg-preview">
              <UI.MetricStrip>
                <UI.StatCard
                  label="Net take-home"
                  value={<UI.AnimatedNumber instant value={net} format={money} />}
                  delta={UI.formatPercent(net / employerCost, "ro-RO")}
                  tone="positive"
                  context={vouchers ? "Includes meal vouchers" : "Cash salary only"}
                />
                <UI.StatCard
                  label="Employer total cost"
                  value={<UI.AnimatedNumber instant value={employerCost} format={money} />}
                  tone="accent"
                  context="Includes 2.25% CAM"
                />
              </UI.MetricStrip>
              <div className="pg-row">
                <UI.Badge tone="default">Standard regime</UI.Badge>
                <UI.Badge tone="accent">RON</UI.Badge>
                <UI.Badge tone="positive" variant="solid">
                  Illustrative example
                </UI.Badge>
                <UI.Badge tone="warning" variant="outline">
                  Indicative rate
                </UI.Badge>
              </div>
            </div>
            <UI.CodeBlock filename="Metrics.tsx" code={SNIPPETS.metrics} />
          </div>
        </div>
      </section>

      <section id="controls" className="pg-band pg-band-alt">
        <div className="pui-wrap">
          <div className="pg-band-head">
            <h2>Controls and inputs</h2>
            <p>Pin the net estimate, then change the salary or meal vouchers to compare results.</p>
          </div>
          <div className="pg-specimen">
            <div className="pg-preview">
              <div className="pg-row">
                <UI.SegmentedControl
                  label="Number format"
                  value={locale}
                  onChange={setLocale}
                  options={[
                    { label: "Romanian", value: "ro-RO" },
                    { label: "English", value: "en-US" },
                  ]}
                />
              </div>
              <UI.NumberSliderInput
                label="Monthly gross salary"
                hint={locale === "ro-RO" ? "Try 12.500,00" : "Try 12,500.00"}
                showBounds
                invalidMessage="Enter a valid amount or press Escape to cancel."
                value={demoGross}
                onChange={setDemoGross}
                min={4000}
                max={30000}
                step={500}
                suffix="RON"
                locale={locale}
                presets={[8000, 12000, 18000, 24000]}
              />
              <UI.Separator />
              <UI.Switch
                label="Include meal vouchers"
                description="Adds 800 RON to the monthly estimate"
                checked={vouchers}
                onCheckedChange={setVouchers}
              />
              <UI.Separator />
              <UI.Tabs defaultValue="monthly">
                <UI.TabsList label="Summary period">
                  <UI.TabsTrigger value="monthly">Monthly view</UI.TabsTrigger>
                  <UI.TabsTrigger value="annual">Annual view</UI.TabsTrigger>
                </UI.TabsList>
                <UI.TabsContent value="monthly">
                  <UI.ResultComparison
                    label="Monthly net"
                    value={net}
                    baseline={baseline}
                    onBaselineChange={setBaseline}
                    locale={locale}
                    options={{ style: "currency", currency: "RON" }}
                  />
                </UI.TabsContent>
                <UI.TabsContent value="annual">
                  <UI.ResultComparison
                    label="Annual net"
                    value={net * 12}
                    baseline={baseline === null ? null : baseline * 12}
                    onBaselineChange={(value) => setBaseline(value === null ? null : net)}
                    locale={locale}
                    options={{ style: "currency", currency: "RON" }}
                  />
                </UI.TabsContent>
              </UI.Tabs>
            </div>
            <UI.CodeBlock filename="Controls.tsx" code={SNIPPETS.controls} />
          </div>
        </div>
      </section>

      <section id="breakdowns" className="pg-band">
        <div className="pui-wrap">
          <div className="pg-band-head">
            <h2>Breakdowns</h2>
            <p>Hover or focus any slice to inspect exact values and shares.</p>
          </div>
          <div className="pg-specimen">
            <div className="pg-preview">
              <UI.BreakdownBar
                label="Tax and net breakdown"
                locale="ro-RO"
                format={money}
                items={[
                  { label: "Net salary", value: net },
                  { label: "CAS pension (25%)", value: cas },
                  { label: "CASS health (10%)", value: cass },
                  { label: "Income tax (10%)", value: tax },
                ]}
              />
              <UI.Separator />
              <UI.BreakdownList>
                <UI.BreakdownRow label="Gross salary" value={money(demoGross)} />
                <UI.BreakdownRow
                  label="Social contributions"
                  note="CAS 25% and CASS 10%"
                  value={money(cas + cass)}
                  emphasis="subtotal"
                />
                <UI.BreakdownRow label="Income tax" value={money(tax)} />
                <UI.BreakdownRow label="Net take-home" value={money(net)} emphasis="total" />
              </UI.BreakdownList>
            </div>
            <UI.CodeBlock filename="Breakdown.tsx" code={SNIPPETS.breakdowns} />
          </div>
        </div>
      </section>

      <Planning />

      <section id="overlays" className="pg-band pg-band-alt">
        <div className="pui-wrap">
          <div className="pg-band-head">
            <h2>Buttons, cards, and overlays</h2>
            <p>
              Compound card slots, tactile button variants, tooltips, dialogs, and empty states.
            </p>
          </div>
          <div className="pg-specimen">
            <div className="pg-preview">
              <div className="pg-row">
                <UI.Button variant="primary" onClick={() => setDialogOpen(true)}>
                  Open dialog
                </UI.Button>
                <UI.Button variant="secondary">Secondary</UI.Button>
                <UI.Button variant="outline">Outline</UI.Button>
                <UI.Button variant="ghost">Ghost</UI.Button>
                <UI.Button variant="destructive">Reset</UI.Button>
                <UI.Tooltip label="Explain tax rate">
                  Standard Romanian employee deductions: 25% CAS, 10% CASS, 10% income tax.
                </UI.Tooltip>
              </div>
              <UI.Separator />
              <UI.EmptyState
                title="No saved scenarios yet"
                action={
                  <UI.Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
                    Save current scenario
                  </UI.Button>
                }
              >
                Compare multiple gross salaries side by side once saved in a session.
              </UI.EmptyState>
            </div>
            <UI.CodeBlock filename="Overlays.tsx" code={SNIPPETS.overlays} />
          </div>
        </div>
      </section>

      <UI.Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Current calculation summary"
        description="Press Escape or click outside to close."
        footer={
          <>
            <UI.Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Close
            </UI.Button>
            <UI.Button variant="primary" onClick={() => setDialogOpen(false)}>
              Done
            </UI.Button>
          </>
        }
      >
        <UI.BreakdownList>
          <UI.BreakdownRow label="Gross salary" value={money(demoGross)} />
          <UI.BreakdownRow label="Net take-home" value={money(net)} emphasis="total" />
        </UI.BreakdownList>
      </UI.Dialog>
    </UI.AppShell>
  );
}

createRoot(document.getElementById("root")!).render(
  <UI.ThemeProvider>
    <Playground />
  </UI.ThemeProvider>,
);
