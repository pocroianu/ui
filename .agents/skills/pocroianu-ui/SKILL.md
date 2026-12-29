---
name: pocroianu-ui
description: >-
  Build or upgrade calculators, financial planners, and interactive data tools using
  @pocroianu/ui, Motion spring physics, shadcn-style compound primitives, Hallmark's
  anti-slop Floor, Taste Skill art direction, and Stageshow interactive craft.
---

# @pocroianu/ui Implementation Skill

Use this skill whenever building or migrating a calculator or web tool under `pocroianu` onto `@pocroianu/ui`.

## 1. Install & Import

```bash
npm install github:pocroianu/ui
```

Import the design tokens and component stylesheet once in the app entry file (`src/main.tsx` or `src/main.jsx`), before any app-specific CSS:

```tsx
import "@pocroianu/ui/styles.css";
```

Load Archivo with its width axis in `index.html` (self-host it where the page must not call Google Fonts):

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" />
```

Wrap the root application in `<ThemeProvider storageKey="<app>-theme">`, which automatically provides `useTheme()`, `<ThemeToggle />`, and `<MotionConfig reducedMotion="user">`.

## 2. Component Mapping for Calculators

- **App chrome:** `AppShell`, `Header`, `Footer`, `ThemeToggle`
- **Main answer:** one `ResultPanel` with `ResultFact` entries per view. In plain HTML, `.pui-result` with `--pui-share`
- **Supporting figures:** `MetricStrip`, `StatCard` (flat tile, never nested Card inside Card), `AnimatedNumber` (smooth spring ticker in `tabular-nums`)
- **Controls:** `NumberSliderInput` (synced formatted input + progress range + preset chips), `SegmentedControl` (`layoutId` spring pill), `Switch`, `Tabs` / `TabsList` / `TabsTrigger` / `TabsContent`
- **Form fields:** `TextField`, `SelectField`, `StepperField`, `CheckboxField`, or `Field` around a custom control
- **Charts:** `LineChart` for change over time, `BarChart` for amounts per period, `Meter` for one value against a limit. At most five series. Never add a second y-axis
- **Comparisons and tables:** `ResultComparison` for one pinned figure, `ScenarioComparison` for several options, `DataTable` for records
- **Plain HTML apps:** the same class names with `@pocroianu/ui/dom`, `/chart`, `/compare` and `/format`. Do not add React or Preact to a framework-free app
- **Breakdowns:** `BreakdownBar` (interactive hover/focus scrub readout + legend), `BreakdownList`, `BreakdownRow` (`normal` | `subtotal` | `total`)
- **Surfaces & overlays:** `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`), `Button` (`primary` | `secondary` | `outline` | `ghost` | `destructive`), `Badge`, `Separator`, `Tooltip`, `Dialog`, `EmptyState`, `CodeBlock`
- **Formatting:** `formatCurrency`, `formatNumber`, `formatPercent`, `cn`

## 3. Visual Direction

The look comes from engraved banknotes: cool paper, evergreen ink and one deep green result panel with a line engraving.

- The result panel is the only dark surface and the only ornament. Everything around it stays plain.
- Archivo is the only family. Headings and large figures use `font-stretch: var(--pui-font-wide)`. Set it after any `font` shorthand, which resets it.
- Show hierarchy with size, weight and width. Keep accent color for actions, selection and the main figure.
- Check text contrast in both themes. Tokens already follow the theme, so do not add separate dark-mode text shades.

## 4. Non-Negotiable Craft Floor (Hallmark + Taste Skill + Stageshow)

1. **Token-driven styling only:** Reference `--pui-*` CSS custom properties (`--pui-bg`, `--pui-paper`, `--pui-ink`, `--pui-muted`, `--pui-line`, `--pui-accent`, `--pui-positive`, `--pui-warning`, `--pui-destructive`, `--pui-series-0..4`) instead of hard-coded hex colors.
2. **Motion discipline:** Never use `transition: all`. Never animate `width`, `height`, `top`, or `left`. Use `transform` and `opacity` or `motion/react` springs (`AnimatedNumber`, `layoutId`, `AnimatePresence`). Always respect `prefers-reduced-motion`. Anything tied to a slider follows it without a transition. Keyboard changes are immediate. Gate hover styles with `@media (hover: hover) and (pointer: fine)`.
3. **Typography & copy discipline:**
   - Sentence case headings (`--pui-font-display` or crisp tight-tracked display type); **no eyebrows**, **no tracked ALL-CAPS labels**, **no middle-dot-joined metadata strings**, **no arrows glued to link text**, **no emojis as icons**, **no purple-to-blue gradients**.
   - Every financial figure uses `.pui-nums` (`font-variant-numeric: tabular-nums`).
4. **Layout hygiene:**
   - `overflow-x: clip` on `html` and `body` (never `100vw`).
   - No card nested inside a card (`StatCard` is flat by design).
   - Keep controls adjacent to the results they change so every drag or toggle gives immediate visual payoff.
   - Instant `:focus-visible` outlines on every interactive element.
5. **Preserve domain accuracy & security:**
   - Never alter validated tax/pension/salary formulas or weaken existing test suites.
   - Keep `npm audit` free of newly introduced vulnerabilities and preserve GitHub Pages `base` paths.
