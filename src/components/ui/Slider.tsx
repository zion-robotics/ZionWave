import { useId, type CSSProperties } from "react";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display: string;
  valueText?: string;
  disabled?: boolean;
  hint?: string;
}

export function Slider({ label, value, min, max, step, onChange, display, valueText, disabled, hint }: SliderProps) {
  const id = useId();
  const fill = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return (
    <div className={`flex flex-col gap-1 ${disabled ? "opacity-60" : ""}`}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        <output htmlFor={id} className="tabular text-sm font-semibold text-tide">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText ?? display}
        aria-describedby={hint ? `${id}-hint` : undefined}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        onChange={(e) => onChange(+e.target.value)}
      />
      {hint && <p id={`${id}-hint`} className="text-sm text-soft">{hint}</p>}
    </div>
  );
}
