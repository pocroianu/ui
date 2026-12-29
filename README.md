# @pocroianu/ui

React and TypeScript components for salary, pension and budget calculators.
[Try the budget planner](https://pocroianu.github.io/ui/)

## Install

Use React and React DOM 18 or newer. Install from GitHub with npm and Node 22.22.2 or newer in the 22.x line. The Git install builds the package from source.

```sh
npm install github:pocroianu/ui
```

Import the stylesheet once, after any CSS reset or Tailwind base layer. The components use plain CSS. Override tokens such as `--pui-accent`, `--pui-paper`, `--pui-ink`, and `--pui-radius` on your themed container. Use `.pui-nums` for tabular figures.

## Savings calculator

```tsx
import { useState } from "react";
import {
  ThemeProvider,
  ThemeToggle,
  NumberSliderInput,
  StatCard,
  formatCurrency,
} from "@pocroianu/ui";
import "@pocroianu/ui/styles.css";

export function Savings() {
  const [income, setIncome] = useState(8000);
  return (
    <ThemeProvider>
      <ThemeToggle />
      <NumberSliderInput
        label="Monthly income"
        suffix="RON"
        min={0}
        max={30000}
        step={100}
        presets={[5000, 8000, 12000]}
        value={income}
        onChange={setIncome}
      />
      <StatCard
        label="Monthly savings"
        value={formatCurrency(income * 0.2)}
        context="20% of take-home pay"
        tone="positive"
      />
    </ThemeProvider>
  );
}
```

## Component guide

| Export                               | Props and behavior                                                                                                                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ThemeProvider, ThemeToggle, useTheme | Wrap a subtree with the provider. The toggle selects light, dark or system. The hook returns `{ theme, setTheme }`. Customize `storageKey` (default `pui-theme`) or `defaultTheme` (system).                                              |
| AppShell, Header, Footer             | Pass `header` and `footer` to AppShell. Children render in main. Header accepts `brand`, `nav` and `actions`. Footer takes children.                                                                                                      |
| Card                                 | Optional `title`, `subtitle`, `badge`, `action` and `density` (compact, normal or roomy).                                                                                                                                                 |
| MetricStrip, StatCard                | Group cards in a responsive strip. Each takes `label`, formatted `value`, optional `context` and `tone`.                                                                                                                                  |
| NumberSliderInput                    | Controlled numeric `value` and `onChange`, `label`, `min`, `max`, positive `step` (default 1), optional `prefix`, `suffix`, `locale`, numeric `presets`. Type ungrouped amounts. Enter or blur commits and snaps to step. Escape cancels. |
| SegmentedControl                     | Controlled string `value`, `onChange`, `label`, and `options` with label and value. Use arrow keys to select.                                                                                                                             |
| BreakdownBar                         | Supply `items` with unique label, numeric value and optional CSS color. Only positive finite amounts contribute. Optional `label`, `format(value)` and `locale`. Hover segments or focus legend rows to inspect.                          |
| BreakdownList, BreakdownRow          | Nest rows in a list. Set `label`, `value` and optional `emphasis` (normal, subtotal, total).                                                                                                                                              |
| Button, Badge                        | Button accepts native button props and defaults to type button. Badge takes children and optional `tone`.                                                                                                                                 |
| Tooltip, EmptyState                  | Tooltip takes help text as children and an optional trigger `label`. Escape dismisses it. EmptyState takes `title`, children and optional `action`.                                                                                       |

Tones are `default`, `positive`, `warning` and `accent`. CSS follows the system color scheme unless a container specifies `data-theme="light"` or `data-theme="dark"`.

### Formatting

- `formatCurrency(1250, "EUR", "en-US")` formats money. Currency defaults to RON.
- `formatNumber(1234.5, "ro-RO")` returns `1.234,5`.
- `formatPercent(0.125, "en-US")` returns `12.5%`.

All three default to Romanian and accept Intl.NumberFormatOptions after the locale.

## Development

Run `npm ci`, then `npm run dev` for the playground. Check changes with `npm run typecheck`, `npm test` and `npm audit`. Run `npm run build:lib` for ESM, declarations and CSS in dist. Run `npm run build:demo` for the Pages site in demo/dist with base /ui/.

MIT © 2026 Geani Pocroianu
