import { h, render } from "preact";
import { useState } from "preact/hooks";
import {
  ThemeProvider,
  Switch,
  NumberSliderInput,
  ResultComparison,
  LineChart,
  BarChart,
  ScenarioComparison,
  DataTable,
  StepperField,
  SelectField,
  TextField,
} from "@pocroianu/ui/preact";
import { formatNumber } from "@pocroianu/ui/format";
function Example() {
  const [value, setValue] = useState(1250);
  const [extra, setExtra] = useState(false);
  const [baseline, setBaseline] = useState(null);
  const [count, setCount] = useState(2);
  const [year, setYear] = useState(2024);
  const [name, setName] = useState("");
  const labels = Array.from({ length: count }, (_, i) => String(year + i));
  return h(ThemeProvider, {}, [
    h(NumberSliderInput, {
      label: "Amount",
      value,
      onChange: setValue,
      min: 0,
      max: 2000,
      step: 0.5,
      suffix: "RON",
      showBounds: true,
      invalidMessage: "Invalid number",
      presets: [100, 200],
    }),
    h(Switch, {
      label: "Extra",
      description: "Add ten",
      checked: extra,
      onCheckedChange: setExtra,
    }),
    h(ResultComparison, {
      label: "Total",
      value: value + (extra ? 10 : 0),
      baseline,
      onBaselineChange: setBaseline,
    }),
    h("span", { id: "value" }, formatNumber(value)),
    h(StepperField, { label: "Years", value: count, onChange: setCount, min: 1, max: 9 }),
    h(SelectField, {
      label: "Start",
      value: year,
      onChange: setYear,
      options: [2024, 2030].map((n) => ({ value: n, label: String(n) })),
    }),
    h(TextField, { label: "Name", value: name, onChange: setName, error: name ? "" : "Required" }),
    ...[LineChart, BarChart].map((Chart, i) =>
      h(Chart, {
        label: ["Trend", "Totals"][i],
        labels,
        series: [{ label: "Pay", values: labels.map((_, n) => 100 * (n + 1)) }],
      }),
    ),
    h(ScenarioComparison, {
      label: "Offers",
      baselineId: "a",
      metrics: [{ key: "net", label: "Net", better: "higher" }],
      scenarios: [
        { id: "a", label: "Now", values: { net: 100 } },
        { id: "b", label: "Offer", values: { net: 150 } },
      ],
    }),
    h(DataTable, {
      label: "People",
      rows: [{ n: "Bo" }, { n: "Ana" }],
      getRowKey: (r) => r.n,
      columns: [
        { key: "n", header: "Person", rowHeader: true, cell: (r) => r.n, sort: (r) => r.n },
      ],
    }),
  ]);
}
render(h(Example), document.body);
