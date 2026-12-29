import { type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn.js";

export type CardDensity = "compact" | "normal" | "roomy";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  children: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  action?: ReactNode;
  density?: CardDensity;
}

export function Card({
  children,
  title,
  subtitle,
  badge,
  action,
  density = "normal",
  className,
  ...props
}: CardProps) {
  const hasHeader = Boolean(title || subtitle || badge || action);
  return (
    <section
      data-slot="card"
      data-density={density}
      className={cn("pui-card", `pui-card-${density}`, className)}
      {...props}
    >
      {hasHeader ? (
        <CardHeader>
          <div className="pui-card-heading">
            {title ? <CardTitle>{title}</CardTitle> : null}
            {subtitle ? <CardDescription>{subtitle}</CardDescription> : null}
          </div>
          {badge || action ? (
            <CardAction>
              {badge}
              {action}
            </CardAction>
          ) : null}
        </CardHeader>
      ) : null}
      {children}
    </section>
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-header" className={cn("pui-card-head", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 data-slot="card-title" className={cn("pui-card-title", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="card-description" className={cn("pui-card-desc", className)} {...props} />;
}

export function CardAction({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-action" className={cn("pui-card-action", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-content" className={cn("pui-card-content", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-footer" className={cn("pui-card-footer", className)} {...props} />;
}
