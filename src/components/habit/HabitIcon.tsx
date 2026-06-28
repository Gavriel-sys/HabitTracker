import { resolveIcon } from "@/lib/icons";

type Props = {
  name?: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
};

/** Render a habit's lucide icon by name, with a safe fallback. */
export function HabitIcon({ name, size = 20, className, strokeWidth }: Props) {
  const Icon = resolveIcon(name);
  return <Icon size={size} className={className} strokeWidth={strokeWidth} />;
}
