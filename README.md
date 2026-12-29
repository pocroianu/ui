# @pocroianu/ui

Shared React + TypeScript UI component library with Motion spring physics, composable `data-slot` primitives, and editorial fintech design tokens — built for calculators and interactive data tools.

**Live Playground:** [https://pocroianu.github.io/ui/](https://pocroianu.github.io/ui/)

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

## Components

- **Theme & Motion:** `ThemeProvider` (wraps `MotionConfig reducedMotion="user"`), `useTheme`, `ThemeToggle`
- **Layout & Surfaces:** `AppShell`, `Header`, `Footer`, `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`), `Separator`, `EmptyState`
- **Financial Figures:** `AnimatedNumber`, `StatCard`, `MetricStrip`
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
```

## License

MIT — see [LICENSE](LICENSE).
