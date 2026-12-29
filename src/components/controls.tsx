import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { cn } from "../lib/cn.js";
import { formatNumber } from "../utils/format.js";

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
  hint?: ReactNode;
  className?: string;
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
  hint,
  className,
}: NumberSliderInputProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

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
    if (draft?.trim()) {
      const normalized = draft
        .trim()
        .replace(new RegExp(`[^0-9\\-${decimal === "." ? "\\." : decimal}]`, "g"), "")
        .replace(decimal, ".");
      if (normalized) change(Number(normalized));
    }
    setDraft(null);
  }

  const ratio = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div data-slot="number-slider" className={cn("pui-slider-field pui-nums", className)}>
      <div className="pui-slider-head">
        <label htmlFor={id} className="pui-field-label">
          {label}
        </label>
        {hint ? <span className="pui-field-hint">{hint}</span> : null}
      </div>

      <div className="pui-input-box">
        {prefix ? <span className="pui-affix">{prefix}</span> : null}
        <input
          id={id}
          inputMode="decimal"
          value={draft ?? fmt(value)}
          onFocus={(e) => {
            setDraft(String(value).replace(".", decimal));
            e.target.select();
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
            if (e.key === "Escape") setDraft(null);
          }}
        />
        {suffix ? <span className="pui-affix">{suffix}</span> : null}
      </div>

      <div className="pui-range-wrap" style={{ "--pui-progress": `${ratio}%` } as CSSProperties}>
        <input
          aria-label={label + " slider"}
          aria-valuetext={[prefix, fmt(value), suffix].filter(Boolean).join(" ")}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => change(e.target.valueAsNumber)}
        />
      </div>

      {presets.length > 0 ? (
        <div className="pui-chips" role="group" aria-label={label + " presets"}>
          {presets.map((n) => (
            <button
              type="button"
              key={n}
              className="pui-chip"
              aria-pressed={value === n}
              onClick={() => change(n)}
            >
              {fmt(n)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: readonly { label: string; value: T }[];
  className?: string;
}) {
  const name = useId();
  return (
    <div
      data-slot="segmented-control"
      role="radiogroup"
      aria-label={label}
      className={cn("pui-segments", className)}
    >
      {options.map((o) => {
        const active = value === o.value;
        return (
          <label key={o.value} className="pui-segment" data-active={active ? "true" : "false"}>
            <input
              type="radio"
              name={name}
              checked={active}
              onChange={() => onChange(o.value)}
            />
            {active ? (
              <motion.span
                layoutId={"pui-seg-" + name}
                className="pui-segment-pill"
                transition={{ type: "spring", stiffness: 480, damping: 36 }}
                aria-hidden="true"
              />
            ) : null}
            <span className="pui-segment-label">{o.label}</span>
          </label>
        );
      })}
    </div>
  );
}

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className,
}: SwitchProps) {
  const id = useId();
  return (
    <div data-slot="switch-field" className={cn("pui-switch-row", className)}>
      <div className="pui-switch-copy">
        <label htmlFor={id} className="pui-switch-label">
          {label}
        </label>
        {description ? <span className="pui-switch-desc">{description}</span> : null}
      </div>
      <button
        id={id}
        data-slot="switch"
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className="pui-switch"
        data-state={checked ? "checked" : "unchecked"}
        onClick={() => onCheckedChange(!checked)}
      >
        <motion.span
          className="pui-switch-thumb"
          animate={{ x: checked ? 18 : 0 }}
          transition={{ type: "spring", stiffness: 560, damping: 34 }}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

interface TabsContextValue {
  value: string;
  setValue: (next: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  children,
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const baseId = useId();

  function setValue(next: string) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <TabsContext.Provider value={{ value: current, setValue, baseId }}>
      <div data-slot="tabs" className={cn("pui-tabs", className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function TabsList({
  children,
  label = "Tabs",
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const triggers = Array.from(
      ref.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [],
    );
    if (!triggers.length) return;
    const index = triggers.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;

    let nextIndex = -1;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % triggers.length;
    if (e.key === "ArrowLeft") nextIndex = (index - 1 + triggers.length) % triggers.length;
    if (e.key === "Home") nextIndex = 0;
    if (e.key === "End") nextIndex = triggers.length - 1;

    if (nextIndex !== -1) {
      e.preventDefault();
      triggers[nextIndex].focus();
      triggers[nextIndex].click();
    }
  }

  return (
    <div
      ref={ref}
      data-slot="tabs-list"
      role="tablist"
      aria-label={label}
      className={cn("pui-tabs-list", className)}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("TabsTrigger must be used inside Tabs");
  const active = ctx.value === value;

  return (
    <button
      data-slot="tabs-trigger"
      type="button"
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={active}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={active ? 0 : -1}
      data-state={active ? "active" : "inactive"}
      className={cn("pui-tab-trigger", className)}
      onClick={() => ctx.setValue(value)}
    >
      {active ? (
        <motion.span
          layoutId={"pui-tab-indicator-" + ctx.baseId}
          className="pui-tab-indicator"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
          aria-hidden="true"
        />
      ) : null}
      <span className="pui-tab-label">{children}</span>
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
}: {
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("TabsContent must be used inside Tabs");
  if (ctx.value !== value) return null;

  return (
    <div
      data-slot="tabs-content"
      role="tabpanel"
      id={`${ctx.baseId}-panel-${value}`}
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      className={cn("pui-tab-panel", className)}
    >
      {children}
    </div>
  );
}
