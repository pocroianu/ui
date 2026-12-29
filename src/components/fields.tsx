import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "../lib/cn.js";

export interface FieldProps {
  /** Leave out only when a label elsewhere on the page points at id. */
  label?: ReactNode;
  hint?: ReactNode;
  /** Shown below the control. Its presence marks the control invalid. */
  error?: ReactNode;
  /** Text after the label, such as "(optional)". */
  note?: ReactNode;
  /** Keep the label for assistive technology only. */
  hideLabel?: boolean;
  className?: string;
}

export interface FieldControlProps {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}

/** Connects a label, hint and error to any control. */
export function Field({
  label,
  hint,
  error,
  note,
  hideLabel = false,
  className,
  id: givenId,
  describedBy,
  children,
}: FieldProps & {
  id?: string;
  describedBy?: string;
  children: (control: FieldControlProps) => ReactNode;
}) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const hintId = hint ? id + "-hint" : undefined;
  const errorId = error ? id + "-error" : undefined;
  return (
    <div data-slot="field" className={cn("pui-field", className)}>
      {label ? (
        <label htmlFor={id} className={cn("pui-field-label", hideLabel && "pui-sr-only")}>
          {label}
          {note ? <span className="pui-field-note"> {note}</span> : null}
        </label>
      ) : null}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [describedBy, hintId, errorId].filter(Boolean).join(" ") || undefined,
      })}
      {hint ? (
        <span id={hintId} className="pui-field-hint">
          {hint}
        </span>
      ) : null}
      {/* Mounted from the start so screen readers announce a message when it arrives. */}
      <span id={errorId} role="status" className="pui-field-error">
        {error}
      </span>
    </div>
  );
}

type Native<T> = Omit<T, "value" | "onChange" | "size" | "prefix" | "className" | "label" | "id">;

export interface TextFieldProps extends FieldProps, Native<InputHTMLAttributes<HTMLInputElement>> {
  id?: string;
  value: string | number;
  onChange: (value: string) => void;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

export function TextField({
  label,
  hint,
  error,
  note,
  hideLabel,
  className,
  id,
  value,
  onChange,
  prefix,
  suffix,
  type = "text",
  "aria-describedby": describedBy,
  ...input
}: TextFieldProps) {
  const affixId = useId();
  return (
    <Field
      {...{ label, hint, error, note, hideLabel, className, id }}
      describedBy={cn(describedBy as string | undefined, suffix ? affixId : undefined) || undefined}
    >
      {(control) => (
        <div className="pui-control">
          {prefix ? <span className="pui-affix">{prefix}</span> : null}
          <input
            {...input}
            {...control}
            type={type}
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
          />
          {suffix ? (
            <span id={affixId} className="pui-affix">
              {suffix}
            </span>
          ) : null}
        </div>
      )}
    </Field>
  );
}

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SelectFieldProps<T extends string | number>
  extends FieldProps, Native<SelectHTMLAttributes<HTMLSelectElement>> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly SelectOption<T>[];
}

export function SelectField<T extends string | number>({
  label,
  hint,
  error,
  note,
  hideLabel,
  className,
  id,
  value,
  onChange,
  options,
  "aria-describedby": describedBy,
  ...select
}: SelectFieldProps<T>) {
  return (
    <Field
      {...{ label, hint, error, note, hideLabel, className, id }}
      describedBy={describedBy as string | undefined}
    >
      {(control) => (
        <div className="pui-control pui-control-select">
          <select
            {...select}
            {...control}
            value={value}
            onChange={(e) => {
              // Read the typed option back so numeric values stay numbers.
              const option = options[e.currentTarget.selectedIndex];
              if (option) onChange(option.value);
            }}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))}
          </select>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m4.5 6.5 3.5 3.5 3.5-3.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </Field>
  );
}

export interface StepperFieldProps extends FieldProps {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  decreaseLabel?: string;
  increaseLabel?: string;
  disabled?: boolean;
}

/** Small whole counts, such as dependents or years. */
export function StepperField({
  label,
  hint,
  error,
  note,
  hideLabel,
  className,
  id,
  value,
  onChange,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  disabled = false,
}: StepperFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  function change(next: number) {
    const bounded = Math.min(max, Math.max(min, Math.floor(next)));
    if (bounded !== value) onChange(bounded);
  }
  function nudge(by: number) {
    setDraft(null);
    change(value + by);
  }
  return (
    <Field
      {...{ label, hint, error, note, hideLabel, id }}
      className={cn("pui-stepper", className)}
    >
      {(control) => (
        <div className="pui-control">
          <button
            type="button"
            className="pui-step"
            aria-label={decreaseLabel}
            disabled={disabled || value <= min}
            onClick={() => nudge(-step)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <input
            {...control}
            type="number"
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            value={draft ?? value}
            onChange={(e) => {
              setDraft(e.currentTarget.value);
              if (e.currentTarget.value !== "" && Number.isFinite(e.currentTarget.valueAsNumber))
                change(e.currentTarget.valueAsNumber);
            }}
            onBlur={() => setDraft(null)}
          />
          <button
            type="button"
            className="pui-step"
            aria-label={increaseLabel}
            disabled={disabled || value >= max}
            onClick={() => nudge(step)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3.5 8h9M8 3.5v9"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      )}
    </Field>
  );
}

export interface CheckboxFieldProps {
  label: ReactNode;
  description?: ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function CheckboxField({
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}: CheckboxFieldProps) {
  const id = useId();
  return (
    <div data-slot="checkbox-field" className={cn("pui-check", className)}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-describedby={description ? id + "-description" : undefined}
        onChange={(e) => onCheckedChange(e.currentTarget.checked)}
      />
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
    </div>
  );
}
