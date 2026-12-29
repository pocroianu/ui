import type { CSSProperties, ReactNode } from "react";
import { cn } from "../lib/cn.js";

export interface ResultPanelProps {
  label: ReactNode;
  value: ReactNode;
  context?: ReactNode;
  action?: ReactNode;
  /** Turns the engraving. A share from 0 to 1 makes it follow the result. Decorative only. */
  share?: number;
  /** ResultFact entries. */
  children?: ReactNode;
  className?: string;
}

/** The main answer on a page. Use one per view. */
export function ResultPanel({
  label,
  value,
  context,
  action,
  share = 0,
  children,
  className,
}: ResultPanelProps) {
  const turn = Number.isFinite(share) ? Math.min(1, Math.max(0, share)) : 0;
  return (
    <section
      data-slot="result-panel"
      className={cn("pui-result", className)}
      style={{ "--pui-share": turn } as CSSProperties}
    >
      <div className="pui-result-head">
        <span className="pui-result-label">{label}</span>
        {action}
      </div>
      <strong className="pui-result-value pui-nums">{value}</strong>
      {context ? <div className="pui-result-context">{context}</div> : null}
      {children ? <dl className="pui-result-facts pui-nums">{children}</dl> : null}
    </section>
  );
}

export function ResultFact({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
