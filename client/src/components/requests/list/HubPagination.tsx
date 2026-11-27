"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function HubPagination({
  page,
  limit,
  total,
  onChange,
  variant = "center",
}: {
  page: number;
  limit: number;
  total: number;
  onChange: (page: number) => void;
  variant?: "center" | "spread";
}) {
  const t = useTranslations("ba.cm");
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (total === 0) return null;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const windowStart = Math.max(1, Math.min(page - 2, totalPages - 4));
  const windowEnd = Math.min(totalPages, windowStart + 4);
  const pages: number[] = [];
  for (let p = windowStart; p <= windowEnd; p++) pages.push(p);

  const controls =
    totalPages > 1 ? (
      <div className="figma-hub__pagination-inner">
        <button
          type="button"
          className="figma-hub__page-btn"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={cn("figma-hub__page-btn", p === page && "is-active")}
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className="figma-hub__page-btn"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    ) : null;

  if (variant === "spread") {
    return (
      <nav
        className="figma-hub__pagination figma-hub__pagination--spread"
        aria-label="Pagination"
      >
        <p className="figma-hub__pagination-range">
          {t("paginationRange", { start, end, total })}
        </p>
        {controls}
      </nav>
    );
  }

  if (!controls) return null;

  return (
    <nav className="figma-hub__pagination" aria-label="Pagination">
      {controls}
    </nav>
  );
}