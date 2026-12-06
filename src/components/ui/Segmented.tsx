import type { ReactNode } from "react";

interface Option<T extends string> { value: T; label: ReactNode; disabled?: boolean }

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  size?: "md" | "lg";
}

/** Group of toggle buttons with aria-pressed. One is always pressed. */
export function Segmented<T extends string>({ label, value, options, onChange, size = "md" }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-control border border-line bg-mist p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={o.disabled}
            onClick={() => !on && onChange(o.value)}
            className={`inline-flex items-center justify-center gap-2 rounded-[6px] px-4 font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
              size === "lg" ? "min-h-[44px] text-base" : "min-h-[36px] text-sm"
            } ${on ? "bg-surface text-ink" : "text-soft hover:text-ink"}`}
            style={on ? { boxShadow: "0 1px 2px rgb(18 32 46 / 0.12)" } : undefined}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
