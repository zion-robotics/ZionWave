import { useId } from "react";

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  hint?: string;
}

export function Toggle({ label, checked, onChange, disabled, hint }: ToggleProps) {
  const id = useId();
  return (
    <div className={`flex items-start justify-between gap-4 ${disabled ? "opacity-60" : ""}`}>
      <div className="flex min-w-0 flex-col">
        <label htmlFor={id} className={`pt-2 text-base font-medium ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
          {label}
        </label>
        {hint && <p id={`${id}-hint`} className="text-sm text-soft">{hint}</p>}
      </div>
      <span className="relative inline-flex h-11 w-14 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          role="switch"
          aria-checked={checked}
          aria-describedby={hint ? `${id}-hint` : undefined}
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 m-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none relative h-7 w-12 rounded-full border border-line bg-mist transition-colors duration-150 peer-checked:border-tide peer-checked:bg-tide peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tide"
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-[7px] top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-surface transition-transform duration-150 ${checked ? "translate-x-5" : ""}`}
          style={{ boxShadow: "0 1px 2px rgb(0 0 0 / 0.25)" }}
        />
      </span>
    </div>
  );
}
