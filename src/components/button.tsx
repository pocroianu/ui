import { type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "../lib/cn.js";

export type Tone = "default" | "positive" | "warning" | "accent" | "destructive";
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={type}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.975 }}
      transition={{ type: "spring", stiffness: 600, damping: 35 }}
      className={cn("pui-btn", `pui-btn-${variant}`, `pui-btn-${size}`, className)}
      {...(props as HTMLMotionProps<"button">)}
    />
  );
}

export type BadgeVariant = "subtle" | "solid" | "outline";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: Tone;
  variant?: BadgeVariant;
}

export function Badge({
  children,
  tone = "default",
  variant = "subtle",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-pui-tone={tone}
      data-variant={variant}
      className={cn("pui-badge", `pui-badge-${variant}`, className)}
      {...props}
    >
      {children}
    </span>
  );
}
