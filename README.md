# @pocroianu/ui

Shared calculator components for React and Preact. The same TypeScript sources power both entry points.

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

## Preact and standalone utilities

Install Preact 10.26 or later in the 10.x series for the Preact entry point. The main entry point uses React and React DOM 18 or later. Both use the same stylesheet. Preact renders final values immediately and keeps React and Motion out of the browser bundle.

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

NumberSliderInput accepts showBounds and invalidMessage. The parser favors valid grouping for the selected locale. In Romanian, 1.234 means 1234 and 12.5 means 12.5. Malformed input returns null. Enter or blur commits a valid value. Escape restores the previous amount.

## Components

- **Theme & Motion:** `ThemeProvider` (wraps `MotionConfig reducedMotion="user"`), `useTheme`, `ThemeToggle`
- **Layout & Surfaces:** `AppShell`, `Header`, `Footer`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`), `Separator`, `EmptyState`
- **Financial Figures:** `ResultComparison`, `AnimatedNumber`, `StatCard`, `MetricStrip`
- **Controls & Inputs:** `NumberSliderInput`, `SegmentedControl`, `Switch`, `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`)
- **Data Breakdowns:** `BreakdownBar`, `BreakdownList`, `BreakdownRow`
- **Actions & Overlays:** `Button` (`primary`, `secondary`, `outline`, `ghost`, `destructive`), `Badge` (`subtle`, `solid`, `outline`), `Tooltip`, `Dialog`, `CodeBlock`
- **Formatting Utilities:** `formatCurrency`, `formatNumber`, `formatPercent`, `cn`

## Design References & Agent Skills

Saved design references, upstream skill guides, and tool documentation live in this repository:

- **[docs/references.md](docs/references.md)** — Overview of the five upstream references (`taste-skill`, `shadcn/ui`, `hallmark`, `motion`, `stageshow`).
- **[.agents/skills/pocroianu-ui/SKILL.md](.agents/skills/pocroianu-ui/SKILL.md)** — Unified guide for adopting `@pocroianu/ui` across calculators and data tools.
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
