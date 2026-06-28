type Props = {
  /** 0..1 fraction filled. */
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  /** Track color behind the progress arc. */
  trackColor?: string;
  children?: React.ReactNode;
};

/** Lightweight SVG circular progress indicator. */
export function ProgressRing({
  value,
  size = 44,
  stroke = 5,
  color = "var(--primary)",
  trackColor = "var(--surface-strong)",
  children,
}: Props) {
  const clamped = Math.max(0, Math.min(1, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * clamped;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          style={{ transition: "stroke-dasharray 0.35s ease" }}
        />
      </svg>
      {children != null && (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">
          {children}
        </span>
      )}
    </div>
  );
}
