"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

export function FigmaHubFilters({
  value,
  onChange,
  onSearch,
  newRequestHref,
  showNewRequest,
}: {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
  newRequestHref?: string;
  showNewRequest?: boolean;
}) {
  const t = useTranslations("ba");
  const tCommon = useTranslations("common");

  return (
    <section className="figma-hub__filter-panel">
      <div className="figma-hub__filter-title-row">
        <h2 className="m-0 text-xl font-semibold capitalize text-foreground">{t("filtersTitle")}</h2>
      </div>
      <div className="figma-hub__filter-fields">
        <div>
          <label className="figma-hub__field-label" htmlFor="rcoc-hub-search">
            {t("searchLabel")}
          </label>
          <input
            id="rcoc-hub-search"
            className="figma-hub__field-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("filtersPlaceholder")}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
          />
        </div>
        <div className="figma-hub__filter-actions">
          <button type="button" onClick={onSearch} className="figma-hub__btn-search">
            {tCommon("search")}
          </button>
          {showNewRequest && newRequestHref && (
            <Link href={newRequestHref} className="figma-hub__btn-new">
              {t("newRequest")}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}