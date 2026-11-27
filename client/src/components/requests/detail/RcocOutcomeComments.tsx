"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { ApprovalTrailEntry } from "@/types/rcoc.types";
import { formatDateTime } from "@/lib/formatters";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

export function RcocOutcomeComments({ entries }: { entries: ApprovalTrailEntry[] }) {
  const t = useTranslations("rcocOutcome.comments");
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);

  const sorted = useMemo(
    () => [...entries].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()),
    [entries]
  );

  if (!sorted.length) return null;

  const multi = sorted.length > 1;
  const visible = expanded ? sorted : sorted.slice(0, 1);

  return (
    <section className="figma-rcoc-outcome-comments" aria-label={t("sectionTitle")}>
      <header className="figma-rcoc-outcome-comments__head">
        <h2 className="figma-rcoc-outcome-comments__title">{t("sectionTitle")}</h2>
        {multi ? (
          <button
            type="button"
            className="figma-rcoc-outcome-comments__toggle"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            {expanded ? t("collapse") : t("expand", { count: sorted.length })}
          </button>
        ) : null}
      </header>
      <ul className={cn("figma-rcoc-outcome-comments__list", multi && !expanded && "is-collapsed")}>
        {visible.map((entry) => (
          <li key={`${entry.type}-${entry.at}`} className="figma-rcoc-outcome-comments__item">
            <div className="figma-rcoc-outcome-comments__meta">
              <span className="figma-rcoc-outcome-comments__actor">
                {entry.actorName ?? t("unknownActor")}
              </span>
              <span className="figma-rcoc-outcome-comments__date">
                {formatDateTime(entry.at, locale)}
              </span>
            </div>
            <p className="figma-rcoc-outcome-comments__body">{entry.comment}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}