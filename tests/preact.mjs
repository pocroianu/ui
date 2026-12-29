import { h, render } from "preact";
import { useState } from "preact/hooks";
import { ThemeProvider, Switch, NumberSliderInput, ResultComparison } from "@pocroianu/ui/preact";
import { formatNumber } from "@pocroianu/ui/format";
function Example() {
  const [value, setValue] = useState(1250);
  const [extra, setExtra] = useState(false);
  const [baseline, setBaseline] = useState(null);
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
  ]);
}
render(h(Example), document.body);
