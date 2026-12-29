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
import { useIndicatorMotion } from "../lib/indicator.js";
import { formatNumber, parseNumber } from "../utils/format.js";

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
  showBounds?: boolean;
  invalidMessage?: string;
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
  showBounds = false,
  invalidMessage,
  className,
}: NumberSliderInputProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const fmt = (n: number) => formatNumber(n, locale, { maximumFractionDigits: 20 });

  const decimal =
    new Intl.NumberFormat(locale).formatToParts(1.1).find((p) => p.type === "decimal")?.value ??
    ".";

  function change(n: number) {
    if (!Number.isFinite(n)) return;
    const ticks = Math.min(
      Math.floor((max - min) / step + 1e-10),
      Math.max(0, Math.round((n - min) / step)),
    );
    onChange(Number((min + ticks * step).toPrecision(15)));
  }

  const parsed = draft === null ? null : parseNumber(draft, locale);
  const invalid = Boolean(draft?.trim()) && parsed === null;
  const hintId = hint ? id + "-hint" : undefined;
  const errorId = invalid && invalidMessage ? id + "-error" : undefined;
  const describe = (n: number) => [prefix, fmt(n), suffix].filter(Boolean).join(" ");
  function commit() {
    if (parsed !== null && parsed !== value) change(parsed);
    setDraft(null);
  }

  const ratio = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div data-slot="number-slider" className={cn("pui-slider-field pui-nums", className)}>
      <div className="pui-slider-head">
        <label htmlFor={id} className="pui-field-label">
          {label}
        </label>
        {hint ? (
          <span id={hintId} className="pui-field-hint">
            {hint}
          </span>
        ) : null}
      </div>

      <div className="pui-input-box">
        {prefix ? <span className="pui-affix">{prefix}</span> : null}
        <input
          id={id}
          inputMode="decimal"
          aria-invalid={invalid || undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
          value={draft ?? fmt(value)}
          onFocus={(e) => {
            const raw = String(value).replace(".", decimal);
            e.currentTarget.value = raw;
            setDraft(raw);
            e.currentTarget.select();
          }}
          onChange={(e) => setDraft(e.currentTarget.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (("nativeEvent" in e ? (e.nativeEvent as globalThis.KeyboardEvent) : e).isComposing)
              return;
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
            if (e.key === "Escape") setDraft(null);
          }}
        />
        {suffix ? <span className="pui-affix">{suffix}</span> : null}
      </div>

      {errorId && (
        <span id={errorId} role="status" className="pui-field-error">
          {invalidMessage}
        </span>
      )}
      <div className="pui-range-wrap" style={{ "--pui-progress": `${ratio}%` } as CSSProperties}>
        <input
          aria-label={label + " slider"}
          aria-valuetext={describe(value)}
          aria-describedby={hintId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => change(e.currentTarget.valueAsNumber)}
        />
      </div>

      {showBounds && (
        <div className="pui-range-bounds" aria-hidden="true">
          <span>{describe(min)}</span>
          <span>{describe(max)}</span>
        </div>
      )}
      {presets.length > 0 ? (
        <div className="pui-chips" role="group" aria-label={label + " presets"}>
          {presets.map((n) => (
            <button
              type="button"
              key={n}
              className="pui-chip"
              aria-pressed={value === n}
              aria-label={describe(n)}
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
  const indicator = useIndicatorMotion(value);
  return (
    <div
      {...indicator.handlers}
      data-slot="segmented-control"
      role="radiogroup"
      aria-label={label}
      className={cn("pui-segments", className)}
    >
      {options.map((o) => {
        const active = value === o.value;
        return (
          <label key={o.value} className="pui-segment" data-active={active ? "true" : "false"}>
            <input type="radio" name={name} checked={active} onChange={() => onChange(o.value)} />
            {active ? (
              <motion.span
                layoutId={`pui-seg-${name}-${indicator.group}`}
                layoutDependency={value}
                className="pui-segment-pill"
                transition={indicator.transition()}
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
  const indicator = useIndicatorMotion(checked);
  return (
    <div
      {...indicator.handlers}
      data-slot="switch-field"
      className={cn("pui-switch-row", className)}
    >
      <div className="pui-switch-copy">
        <label htmlFor={id} className="pui-switch-label">
          {label}
        </label>
        {description ? (
          <span id={id + "-description"} className="pui-switch-desc">
            {description}
          </span>
        ) : null}
      </div>
      <button
        id={id}
        data-slot="switch"
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? id + "-description" : undefined}
        disabled={disabled}
        className="pui-switch"
        data-state={checked ? "checked" : "unchecked"}
        onClick={() => onCheckedChange(!checked)}
      >
        <motion.span
          className="pui-switch-thumb"
          animate={{ x: checked ? 18 : 0 }}
          transition={indicator.transition()}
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
  indicator: ReturnType<typeof useIndicatorMotion>;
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
  const indicator = useIndicatorMotion(current);

  function setValue(next: string) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  return (
    <TabsContext.Provider value={{ value: current, setValue, baseId, indicator }}>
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
  const ctx = useContext(TabsContext);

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
      {...ctx?.indicator.handlers}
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
          layoutId={`pui-tab-indicator-${ctx.baseId}-${ctx.indicator.group}`}
          layoutDependency={ctx.value}
          className="pui-tab-indicator"
          transition={ctx.indicator.transition()}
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
