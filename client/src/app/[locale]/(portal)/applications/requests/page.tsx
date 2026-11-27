"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { ApQueueSegmentTabs, type ApQueueGroup } from "@/components/requests/list/ApQueueSegmentTabs";
import { CaseManagerHubFilters } from "@/components/requests/list/CaseManagerHubFilters";
import {
  emptyAdvancedFilters,
  HubMoreFiltersSheet,
} from "@/components/requests/list/HubMoreFiltersSheet";
import { RcocRequestCard } from "@/components/requests/list/RcocRequestCard";
import { HubPagination } from "@/components/requests/list/HubPagination";
import { HubListEmptyState } from "@/components/requests/list/HubListEmptyState";
import { useRcocList } from "@/hooks/useRcocList";
import { AP_TABS } from "@/lib/constants";
import { isApListFiltered } from "@/lib/listFilterState";

const PAGE_SIZE = 10;

export default function ApplicationsRequestsPage() {
  const t = useTranslations("ap");
  const tList = useTranslations("ba.list");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [group, setGroup] = useState<ApQueueGroup>("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [advDraft, setAdvDraft] = useState(emptyAdvancedFilters);
  const [advApplied, setAdvApplied] = useState(emptyAdvancedFilters);
  const [q, setQ] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const statusFromDropdown = statusFilter !== "all" ? statusFilter : undefined;
    const statusFromAdv = advApplied.requestStatus ? advApplied.requestStatus : undefined;
    return {
      status: statusFromDropdown ?? statusFromAdv,
      group: group === "all" ? undefined : group,
      q: appliedQ || undefined,
      page,
      limit: PAGE_SIZE,
    };
  }, [group, statusFilter, advApplied, appliedQ, page]);

  const { data, isLoading } = useRcocList(params);
  const items = data?.items ?? [];
  const listFiltered = isApListFiltered(statusFilter, group, appliedQ);

  function onSearch() {
    setAppliedQ(q);
    setPage(1);
  }

  return (
    <>
      <PortalPageHead
        homeHref={`/${locale}`}
        breadcrumb={t("breadcrumb")}
        title={t("pageTitle")}
        subtitle={t("pageSubtitle")}
      />

      <div className="figma-rcoc-cm-page">
        <ApQueueSegmentTabs
          value={group}
          onChange={(v) => {
            setGroup(v);
            setPage(1);
          }}
          counts={
            data?.tabCounts
              ? {
                  all: data.tabCounts.all,
                  unassigned: data.tabCounts.unassigned,
                  mine: data.tabCounts.mine,
                }
              : undefined
          }
        />

        <CaseManagerHubFilters
          value={q}
          onChange={setQ}
          onSearch={onSearch}
          statusFilter={statusFilter}
          filterTitle={t("filterTitle")}
          onStatusFilterChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          onMoreFilters={() => {
            setAdvDraft(advApplied);
            setMoreFiltersOpen(true);
          }}
          statusTabs={AP_TABS}
        />

        {isLoading ? (
          <p className="text-muted">{tCommon("loading")}</p>
        ) : items.length === 0 ? (
          <HubListEmptyState filtered={listFiltered} />
        ) : (
          <div className="figma-hub__list">
            {items.map((item) => (
              <RcocRequestCard
                key={item._id}
                item={item}
                variant="caseManager"
                assigneeLabel={tList("assignedApSh")}
                detailHref={`/${locale}/applications/requests/${item._id}`}
              />
            ))}
          </div>
        )}

        {data ? (
          <HubPagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onChange={setPage}
            variant="spread"
          />
        ) : null}

        <HubMoreFiltersSheet
          open={moreFiltersOpen}
          draft={advDraft}
          onChange={setAdvDraft}
          onClose={() => setMoreFiltersOpen(false)}
          onClear={() => setAdvDraft(emptyAdvancedFilters())}
          requestStatusTabs={AP_TABS}
          onApply={() => {
            setAdvApplied(advDraft);
            setMoreFiltersOpen(false);
            setPage(1);
          }}
        />
      </div>
    </>
  );
}