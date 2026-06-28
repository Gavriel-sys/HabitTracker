import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "gradient" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all disabled:opacity-50 disabled:pointer-events-none active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary:
    "bg-[color:var(--primary)] text-white hover:bg-[color:var(--primary-strong)]",
  gradient:
    "text-white shadow-lg shadow-[color:var(--ring)] bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--accent2)] hover:brightness-105",
  ghost:
    "bg-[color:var(--surface)] text-[color:var(--foreground)] hover:bg-[color:var(--surface-strong)] border border-[color:var(--border)]",
  danger:
    "bg-transparent text-[color:var(--danger)] hover:bg-[color:var(--surface-strong)] border border-[color:var(--border)]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: Props) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
