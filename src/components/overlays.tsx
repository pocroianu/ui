import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "../lib/cn.js";

export function Tooltip({
  children,
  label = "More information",
  trigger,
  className,
}: {
  children: ReactNode;
  label?: string;
  trigger?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const openAtPress = useRef(false);
  const still = useRef(false);

  // Pages can move the bubble, so measure where the trigger sits. Offsets ignore the entry scale.
  useLayoutEffect(() => {
    const tip = open && root.current?.querySelector<HTMLElement>('[role="tooltip"]');
    const box = tip && tip.offsetParent?.getBoundingClientRect();
    if (!tip || !box) return;
    const trigger = root.current!.querySelector("button")!.getBoundingClientRect();
    const top = box.top + tip.offsetTop;
    const x = trigger.left + trigger.width / 2 - box.left - tip.offsetLeft;
    const y = (trigger.top > top ? trigger.top : trigger.bottom) - top;
    tip.style.transformOrigin = `${x}px ${y}px`;
  }, [open]);

  return (
    <span
      ref={root}
      data-slot="tooltip"
      className={cn("pui-tip", className)}
      onPointerDownCapture={() => {
        openAtPress.current = open;
      }}
      onMouseEnter={() => {
        still.current = false;
        setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        className="pui-tip-trigger"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        // A tap also sends hover and focus, so toggle from the state before the press.
        onClick={(e) => setOpen(e.detail ? !openAtPress.current : !open)}
        onFocus={(e) => {
          still.current = e.currentTarget.matches(":focus-visible");
          setOpen(true);
        }}
      >
        {trigger ?? "?"}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.span
            id={id}
            role="tooltip"
            className="pui-tip-content"
            initial={still.current ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: DialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          data-slot="dialog-backdrop"
          className="pui-dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          // Free the page as soon as closing starts.
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.16 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <motion.div
            data-slot="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descId : undefined}
            className={cn("pui-dialog", className)}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.14 } }}
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
          >
            <div className="pui-dialog-head">
              <div>
                <h3 id={titleId} className="pui-dialog-title">
                  {title}
                </h3>
                {description ? (
                  <p id={descId} className="pui-dialog-desc">
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="pui-dialog-close"
                aria-label="Close dialog"
                onClick={() => onOpenChange(false)}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
            <div className="pui-dialog-body">{children}</div>
            {footer ? <div className="pui-dialog-footer">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  className,
}: {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div data-slot="code-block" className={cn("pui-code", className)}>
      <div className="pui-code-bar">
        <span className="pui-code-meta">{filename ?? language}</span>
        <button
          type="button"
          className="pui-code-copy"
          onClick={handleCopy}
          aria-live="polite"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="pui-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
