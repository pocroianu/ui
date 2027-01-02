# @pocroianu/ui

Shared calculator components for React and Preact, including financial charts, scenario comparisons, tables and form controls. The same TypeScript sources power both entry points. Plain HTML pages can use the stylesheet with framework-free helpers.

**Live Playground:** [https://pocroianu.net/ui/](https://pocroianu.net/ui/)

## Install

```bash
npm install github:pocroianu/ui
```

Import the stylesheet once at your app entry point:

```tsx
import "@pocroianu/ui/styles.css";
import {
  ThemeProvider,
  ThemeToggle,
  NumberSliderInput,
  SegmentedControl,
  AnimatedNumber,
  BreakdownBar,
  formatCurrency,
} from "@pocroianu/ui";
```

The type is Archivo with its width axis. Load it in your page, or the stylesheet falls back to the system sans:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" />
```

## Preact and standalone utilities

Install Preact 10.26 or later in the 10.x series for the Preact entry point. The main entry point uses React and React DOM 18 or later. Both use the same stylesheet. Preact keeps React and Motion out of the browser bundle, renders numeric values immediately, and shares the Web Animations API pill glide with React and plain DOM.

```tsx
import "@pocroianu/ui/styles.css";
import { useState } from "preact/hooks";
import { ResultComparison } from "@pocroianu/ui/preact";

export function Estimate({ value }: { value: number }) {
  const [baseline, setBaseline] = useState<number | null>(null);
  return (
    <ResultComparison
      label="Monthly cost"
      value={value}
      baseline={baseline}
      onBaselineChange={setBaseline}
      options={{ style: "currency", currency: "RON" }}
    />
  );
}
```

Keep the baseline and current value in the same units. Pass null to clear a pin. Labels can be translated with pinLabel, clearLabel, baselineLabel and changeLabel.

For plain HTML or other frameworks, import `@pocroianu/ui/tokens.css` for colors, typography and theme variables without the component layout rules. Import `parseNumber`, `formatNumber`, `formatCurrency` and `formatPercent` from `@pocroianu/ui/format` without loading a UI runtime.

### Entry points

| Import | Contents | UI runtime |
|---|---|---|
| `@pocroianu/ui` | All components and utilities | React |
| `@pocroianu/ui/preact` | The same components | Preact |
| `@pocroianu/ui/dom` | Behavior for the shared markup | None |
| `@pocroianu/ui/chart` | Axis ticks, scales and SVG paths | None |
| `@pocroianu/ui/compare` | Differences, signed formatting and tone | None |
| `@pocroianu/ui/format` | Number parsing and formatting | None |
| `@pocroianu/ui/styles.css` | Tokens and component styles | None |
| `@pocroianu/ui/tokens.css` | Tokens only | None |

### Plain HTML

Write the same class names as the components and bind the behavior you need. Each binding returns `dispose()`.

```js
import "@pocroianu/ui/styles.css";
import { bindTheme, bindTabs, bindBreakdown, setMeter } from "@pocroianu/ui/dom";

bindTheme(document.querySelector(".pui-root"), { storageKey: "my-app-theme" });
const tabs = bindTabs(document.querySelector("[role=tablist]"), (tabId) => render(tabId));
setMeter(document.querySelector(".pui-meter"), 41.5);
```

- `bindTheme(root, { storageKey })` drives `role="radio"` buttons with `data-mode="light"`, `"dark"` or `"system"`.
- `bindTabs(tablist, onChange)` moves focus with the arrow keys and shows the panel named by `aria-controls`. `select(tabId)` updates it without notifying.
- `bindSegments(group, onChange)` tracks native radio inputs in a `.pui-segments` group.
- `bindSlider(root, options)` wires a `.pui-range` input, `--pui-progress`, `aria-valuetext`, optional formatted `.pui-input`, and `.pui-chip` presets.
- `bindTooltip(trigger, tip)` shows help on hover and focus and hides it on Escape.
- `bindBreakdown(chart).update({ total, items })` fills a `.pui-chart` breakdown. You supply the formatted text and segment weights.
- `setMeter(meter, percent)` positions a `.pui-meter` fill.
- `setResultChange(el, options)` writes a `.pui-result-change` delta receipt inside `.pui-result`.
- `.pui-columns` lays out a strip of columns with gridlines.

[EU Salaries](https://github.com/pocroianu/eu-salaries-gross-to-net) and [Wattmeter](https://github.com/pocroianu/wattmeter) use this entry with calculations written in Blood.

NumberSliderInput accepts showBounds and invalidMessage. The parser favors valid grouping for the selected locale. In Romanian, 1.234 means 1234 and 12.5 means 12.5. Malformed input returns null. Enter or blur commits a valid value. Escape restores the previous amount.

## The main result

```tsx
<ResultPanel label="Net pay" value={formatCurrency(4200)} context="Per month" share={4200 / 7000}>
  <ResultFact label="Employer cost" value={formatCurrency(7150)} />
</ResultPanel>
```

`ResultPanel` is the one dark surface on a page and holds its main answer. The engraving behind it turns with `share`, from 0 to 1. It is decorative, so state the share in text if readers need it. It prints as plain dark text on white. In plain HTML, use `.pui-result` and set `--pui-share`. Pass `ResultChange` in `context` to show a persistent, non-shifting delta receipt against a previous or pinned baseline, and put a pin toggle in `action`.

## Charts, tables and forms

```tsx
<LineChart
  label="Savings balance by year"
  labels={["2024", "2025", "2026"]}
  series={[
    { label: "Balance", values: [6200, 12700, null], area: true },
    { label: "Paid in", values: [6000, 12000, 18000], dashed: true },
  ]}
  reference={{ label: "Goal", value: 20000 }}
  format={formatCurrency}
/>
```

- Charts are SVG and follow the theme tokens. They read the active period on hover, tap or arrow keys, and list the exact values in a table below. Null leaves a gap unless `spanGaps` is set.
- Use at most five series. Their colors stay distinct in both themes for common color vision deficiencies. `BarChart` always starts at zero. `LineChart` does too unless `zero={false}`.
- `ScenarioComparison` compares any number of scenarios with one baseline. Set `better` to color a change, `showPercent` to add the ratio, or `signed` when the values are already changes. `ResultComparison` accepts `better` and `showPercent` as well.
- `DataTable` stacks each row in containers up to 480px wide. Use `layout="scroll"` to keep the grid with a fixed first column. Give a column `sort` to make it sortable, and a `label` when its header is not plain text.
- `.pui-scroll-cue`, `.pui-scroll-cue-x` and `.pui-scroll-cue-y` add pure-CSS scroll-edge masks (using `animation-timeline: scroll()`) where overflow exists. `DataTable layout="scroll"`, `TabsList` and chart data tables include them automatically.
- `TextField`, `SelectField`, `StepperField` and `CheckboxField` connect labels, hints and errors. `SelectField` returns the typed option value. Wrap other controls with `Field`.
- Pass translated text for `tableLabel`, `categoryLabel`, `emptyLabel`, `metricLabel`, `baselineLabel`, `selectLabel`, `decreaseLabel` and `increaseLabel`.

## Motion

- Results, the engraving and slider fills follow the input directly. Use `AnimatedNumber` with `instant` next to a slider.
- Indicators glide after a pointer press via the Web Animations API across React, Preact and plain DOM. Keyboard changes, focus rings and reduced motion appear at once.
- Hover styles apply only to devices that hover. With reduced motion, the engraving stays still.

## Components

- **Theme & Motion:** `ThemeProvider` (wraps `MotionConfig reducedMotion="user"`), `useTheme`, `ThemeToggle`
- **Layout & Surfaces:** `AppShell`, `Header`, `Footer`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`), `Separator`, `EmptyState`
- **Financial Figures:** `ResultPanel`, `ResultFact`, `ResultChange`, `ResultComparison`, `ScenarioComparison`, `AnimatedNumber`, `StatCard`, `MetricStrip`
- **Controls & Inputs:** `NumberSliderInput`, `SegmentedControl`, `Switch`, `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`)
- **Form Fields:** `Field`, `TextField`, `SelectField`, `StepperField`, `CheckboxField`
- **Charts & Tables:** `LineChart`, `BarChart`, `Meter`, `DataTable`
- **Data Breakdowns:** `BreakdownBar`, `BreakdownList`, `BreakdownRow`
- **Actions & Overlays:** `Button` (`primary`, `secondary`, `outline`, `ghost`, `destructive`), `Badge` (`subtle`, `solid`, `outline`), `Tooltip`, `Dialog`, `CodeBlock`
- **Formatting Utilities:** `formatCurrency`, `formatNumber`, `formatPercent`, `parseNumber`, `compareValues`, `formatChange`, `changeTone`, `cn`

## Design References & Agent Skills

Saved design references, upstream skill guides, and tool documentation live in this repository:

- **[docs/references.md](docs/references.md)** — Overview of the five upstream references (`taste-skill`, `shadcn/ui`, `hallmark`, `motion`, `stageshow`).
- [Installation](#install) and [components](#components) cover calculator and data tool integration.
- **[.agents/skills/hallmark/SKILL.md](.agents/skills/hallmark/SKILL.md)**, **[.agents/skills/taste-skill/SKILL.md](.agents/skills/taste-skill/SKILL.md)**, **[.agents/skills/stageshow/SKILL.md](.agents/skills/stageshow/SKILL.md)** — Saved upstream Markdown skills with preserved `LICENSE`/`NOTICE.md` files.

## Development

```bash
npm test
npm run typecheck
npm run build:lib
npm run build:demo
npm run test:browser
```

## License

MIT — see [LICENSE](LICENSE).
