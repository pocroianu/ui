import { useId, useState } from "react";
import { formatNumber } from "./utils/format.js";
export type NumberSliderInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  presets?: readonly number[];
};
export function NumberSliderInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  locale = "ro-RO",
  presets = [],
}: NumberSliderInputProps) {
  const id = useId();
  const [draft, set] = useState<string | null>(null);
  const fmt = (n: number) =>
    formatNumber(n, locale, { maximumFractionDigits: 20 });
  const decimal =
    new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((p) => p.type === "decimal")?.value ?? ".";
  function change(n: number) {
    if (!Number.isFinite(n)) return;
    const ticks = Math.min(
      Math.floor((max - min) / step + 1e-10),
      Math.max(0, Math.round((n - min) / step)),
    );
    onChange(Number((min + ticks * step).toPrecision(15)));
  }
  function commit() {
    if (draft?.trim()) change(Number(draft.trim().replace(decimal, ".")));
    set(null);
  }
  return (
    <div className="pui-input pui-nums">
      <label htmlFor={id}>{label}</label>
      <div className="pui-field">
        {prefix}
        <input
          id={id}
          inputMode="decimal"
          value={draft ?? fmt(value)}
          onFocus={(e) => {
            set(String(value).replace(".", decimal));
            e.target.select();
          }}
          onChange={(e) => set(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
            if (e.key === "Escape") set(null);
          }}
        />
        {suffix}
      </div>
      <input
        aria-label={label + " slider"}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
      <div className="pui-chips">
        {presets.map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={value === n}
            onClick={() => change(n)}
          >
            {fmt(n)}
          </button>
        ))}
      </div>
    </div>
  );
}
export function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: readonly { label: string; value: T }[];
}) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="pui-segments">
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
