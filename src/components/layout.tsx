import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn.js";

export function AppShell({
  children,
  header,
  footer,
  className,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="app-shell" className={cn("pui-shell", className)}>
      {header}
      <main data-slot="app-main" className="pui-main">
        {children}
      </main>
      {footer}
    </div>
  );
}

export function Header({
  brand,
  nav,
  actions,
  className,
}: {
  brand: ReactNode;
  nav?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header data-slot="header" className={cn("pui-header", className)}>
      <div className="pui-wrap pui-header-inner">
        <div className="pui-brand">{brand}</div>
        {nav ? (
          <nav className="pui-nav" aria-label="Primary">
            {nav}
          </nav>
        ) : null}
        {actions ? <div className="pui-header-actions">{actions}</div> : null}
      </div>
    </header>
  );
}

export function Footer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <footer data-slot="footer" className={cn("pui-footer", className)}>
      <div className="pui-wrap pui-footer-inner">{children}</div>
    </footer>
  );
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      data-slot="separator"
      role="separator"
      aria-orientation={orientation}
      className={cn("pui-separator", `pui-separator-${orientation}`, className)}
      {...props}
    />
  );
}

export function EmptyState({
  title,
  children,
  action,
  icon,
  className,
}: {
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div data-slot="empty-state" className={cn("pui-empty", className)}>
      {icon ? <div className="pui-empty-icon" aria-hidden="true">{icon}</div> : null}
      <strong className="pui-empty-title">{title}</strong>
      {children ? <p className="pui-empty-copy">{children}</p> : null}
      {action ? <div className="pui-empty-action">{action}</div> : null}
    </div>
  );
}
