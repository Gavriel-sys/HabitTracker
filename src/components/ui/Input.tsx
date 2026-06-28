import type { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type Props = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: Props) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-3 text-sm",
        "text-[color:var(--foreground)] placeholder:text-[color:var(--muted)]",
        "outline-none focus:border-[color:var(--accent)]",
        className,
      )}
      {...props}
    />
  );
}
