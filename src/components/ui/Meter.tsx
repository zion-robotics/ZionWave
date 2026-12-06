interface MeterProps {
  label: string;
  value: number;
  hot?: boolean;
  size?: "sm" | "lg";
  valueText?: string;
}

const SEGMENTS = 32;

/** Segmented level meter. value is 0 to 1. */
export function Meter({ label, value, hot = false, size = "lg", valueText }: MeterProps) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const lit = Math.round((pct / 100) * SEGMENTS);
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-valuetext={valueText ?? `${pct}%`}
      className={`flex w-full items-stretch gap-[3px] ${size === "lg" ? "h-10" : "h-3"}`}
    >
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const on = i < lit;
        const zone = i >= SEGMENTS - 3 ? "bg-rec" : i >= SEGMENTS - 8 ? "bg-amber" : "bg-tide";
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`flex-1 rounded-[3px] transition-colors duration-75 ${on ? (hot ? "bg-rec" : zone) : "bg-mist"}`}
          />
        );
      })}
    </div>
  );
}

interface UsageBarProps { label: string; value: number }

export function UsageBar({ label, value }: UsageBarProps) {
  const pct = Math.min(100, Math.max(0, value * 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="h-2 w-full overflow-hidden rounded-full bg-mist"
    >
      <div className={`h-full rounded-full ${pct > 85 ? "bg-amber" : "bg-tide"}`} style={{ width: `${Math.max(pct, 1)}%` }} />
    </div>
  );
}
