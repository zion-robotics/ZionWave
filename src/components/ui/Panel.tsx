import type { HTMLAttributes, ReactNode } from "react";

interface PanelProps extends HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "article";
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export function Panel({ as: Tag = "section", title, description, actions, className = "", children, ...rest }: PanelProps) {
  const headingId = title ? `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : undefined;
  return (
    <Tag
      aria-labelledby={Tag === "section" ? headingId : undefined}
      className={`rounded-panel border border-line bg-surface p-4 md:p-6 ${className}`}
      {...rest}
    >
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {title && <h2 id={headingId} className="text-lg">{title}</h2>}
            {description && <p className="max-w-prose text-sm text-soft">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </Tag>
  );
}
