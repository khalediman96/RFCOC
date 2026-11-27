"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { RcocStatus } from "@/types/rcoc.types";
import { BA_TABS } from "@/lib/constants";
import { HubSidesheetDropdown } from "@/components/requests/list/HubSidesheetDropdown";

export function CaseManagerHubFilters({
  value,
  onChange,
  onSearch,
  statusFilter,
  onStatusFilterChange,
  onMoreFilters,
  filterTitle,
  statusTabs,
}: {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  onMoreFilters: () => void;
  filterTitle?: string;
  statusTabs?: RcocStatus[];
}) {
  const t = useTranslations("ba.cm");
  const tCommon = useTranslations("common");
  const tStatus = useTranslations("status");
  const tabs = statusTabs ?? BA_TABS;

  const statusOptions = useMemo(
    () => [
      { value: "all", label: t("selectStatus") },
      ...tabs.map((tab) => ({
        value: tab,
        label: tStatus(tab as RcocStatus),
      })),
    ],
    [t, tStatus, tabs]
  );

  return (
    <section className="figma-hub__filter-panel figma-hub__filter-panel--white">
      <div className="figma-hub__filter-header">
        <h2 className="figma-hub__filter-heading">{filterTitle ?? t("filterTitle")}</h2>
        <button type="button" className="figma-hub__btn-extract">
          {t("extractExcel")}
        </button>
      </div>
      <div className="figma-hub__filter-fields figma-hub__filter-fields--cm">
        <div className="figma-hub__filter-search-col">
          <label className="figma-hub__field-label" htmlFor="cm-hub-search">
            {t("searchApplications")}
          </label>
          <input
            id="cm-hub-search"
            className="figma-hub__field-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={t("searchPlaceholder")}
            onKeyDown={(e) => e.key === "Enter" && onSearch()}
          />
        </div>
        <div className="figma-hub__filter-status-col">
          <HubSidesheetDropdown
            label={t("statusLabel")}
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={statusOptions}
          />
        </div>
      </div>
      <div className="figma-hub__filter-footer figma-hub__filter-footer--actions">
        <div className="figma-hub__filter-footer-group">
          <button type="button" className="figma-hub__more-filters" onClick={onMoreFilters}>
            <SlidersHorizontal className="size-4" aria-hidden />
            {t("moreFilters")}
          </button>
          <button type="button" onClick={onSearch} className="figma-hub__btn-search">
            <Search className="size-4" aria-hidden />
            {tCommon("search")}
          </button>
        </div>
      </div>
    </section>
  );
}