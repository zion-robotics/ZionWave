import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, X } from "lucide-react";

type Tone = "error" | "warning" | "success";

interface BannerProps {
  tone: Tone;
  title: string;
  children?: ReactNode;
  onDismiss?: () => void;
}

const tones: Record<Tone, { wrap: string; icon: ReactNode }> = {
  error: { wrap: "border-rec bg-rec-wash", icon: <CircleAlert size={20} className="text-rec" aria-hidden="true" /> },
  warning: { wrap: "border-amber bg-amber-wash", icon: <AlertTriangle size={20} className="text-amber" aria-hidden="true" /> },
  success: { wrap: "border-tide bg-tide-wash", icon: <CheckCircle2 size={20} className="text-tide" aria-hidden="true" /> }
};

/** Inline banner. Errors are announced assertively, others politely. */
export function Banner({ tone, title, children, onDismiss }: BannerProps) {
  const t = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-control border p-3 pl-4 animate-fade-up ${t.wrap}`}
    >
      <span className="pt-[2px]">{t.icon}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="text-sm text-ink">{children}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="-m-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink hover:bg-surface"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
