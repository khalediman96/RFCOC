"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function RcocReviewAccordion({
  title,
  open,
  onToggle,
  headerActions,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "figma-wizard-step-card figma-wizard-review-panel",
        !open && "figma-wizard-review-panel--collapsed"
      )}
    >
      <header className="figma-wizard-review-panel__head">
        <span className="figma-wizard-review-panel__title">{title}</span>
        <div className="figma-rcoc-review-accordion__head-actions">
          {headerActions}
          <button
            type="button"
            className="figma-wizard-review-panel__chevron"
            onClick={onToggle}
            aria-expanded={open}
            aria-label={title}
          >
            {open ? (
              <ChevronDown className="size-6" aria-hidden strokeWidth={2} />
            ) : (
              <ChevronRight className="size-6" aria-hidden strokeWidth={2} />
            )}
          </button>
        </div>
      </header>
      {open ? <div className="figma-wizard-review-panel__body">{children}</div> : null}
    </section>
  );
}