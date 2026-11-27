"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { RequestSegmentTabs } from "@/components/requests/list/RequestSegmentTabs";
import {
  BaShSegmentTabs,
  type BaShListSegment,
} from "@/components/requests/list/BaShSegmentTabs";
import { CmSegmentTabs } from "@/components/requests/list/CmSegmentTabs";
import { FigmaHubFilters } from "@/components/requests/list/FigmaHubFilters";
import { CaseManagerHubFilters } from "@/components/requests/list/CaseManagerHubFilters";
import { CmSubSegmentTabs } from "@/components/requests/list/CmSubSegmentTabs";
import {
  emptyAdvancedFilters,
  HubMoreFiltersSheet,
} from "@/components/requests/list/HubMoreFiltersSheet";
import type { CmSubFilterKey } from "@/lib/cmSubFilters";
import { RcocRequestCard } from "@/components/requests/list/RcocRequestCard";
import { HubPagination } from "@/components/requests/list/HubPagination";
import { HubStickyCreateBar } from "@/components/requests/list/HubStickyCreateBar";
import { ReportingMatrixCard } from "@/components/requests/list/ReportingMatrixCard";
import { useRcocList } from "@/hooks/useRcocList";
import { useAuth } from "@/hooks/useAuth";
import { BA_TABS } from "@/lib/constants";
import {
  bucketCountsFromTabCounts,
  type CmListBucket,
} from "@/lib/cmBuckets";
import { BA_SH_HUB_STATUSES } from "@/lib/baShHubFilters";
import { HubListEmptyState } from "@/components/requests/list/HubListEmptyState";
import {
  isBaListFiltered,
  isCaseManagerListFiltered,
} from "@/lib/listFilterState";

const PAGE_SIZE_DEFAULT = 8;
const PAGE_SIZE_CM = 10;

export default function BaRequestsPage() {
  const t = useTranslations("ba");
  const tCm = useTranslations("ba.cm");
  const tCommon = useTranslations("common");
  const tPortal = useTranslations("portal");
  const locale = useLocale();
  const { user, canCreate } = useAuth();
  const isCaseManager = user?.role === "CASE_MANAGER";
  const isBaSectionHead = user?.role === "BA_SECTION_HEAD";
  const tBaSh = useTranslations("ba.baSh");
  const tList = useTranslations("ba.list");
  const [baSegment, setBaSegment] = useState<BaShListSegment>("other");

  const [status, setStatus] = useState("all");
  const [cmBucket, setCmBucket] = useState<CmListBucket>("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cmSubFilter, setCmSubFilter] = useState<CmSubFilterKey>("all");
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [advDraft, setAdvDraft] = useState(emptyAdvancedFilters);
  const [advApplied, setAdvApplied] = useState(emptyAdvancedFilters);
  const [q, setQ] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [page, setPage] = useState(1);

  const usesHubLayout = isCaseManager || isBaSectionHead;
  const pageSize = usesHubLayout ? PAGE_SIZE_CM : PAGE_SIZE_DEFAULT;
  const usesCmBuckets = usesHubLayout;

  const params = useMemo(() => {
    if (usesCmBuckets) {
      const statusFromSub = cmSubFilter !== "all" ? cmSubFilter : undefined;
      const statusFromDropdown =
        statusFilter !== "all" ? statusFilter : undefined;
      const statusFromAdv = advApplied.requestStatus ? advApplied.requestStatus : undefined;
      const statusParam = statusFromSub ?? statusFromDropdown ?? statusFromAdv;
      return {
        bucket: !statusParam && cmBucket !== "all" ? cmBucket : undefined,
        status: statusParam,
        q: appliedQ || undefined,
        page,
        limit: pageSize,
        segment: isBaSectionHead ? baSegment : undefined,
      };
    }
    return {
      status: status === "all" ? undefined : status,
      q: appliedQ || undefined,
      page,
      limit: pageSize,
    };
  }, [
    usesCmBuckets,
    isCaseManager,
    isBaSectionHead,
    baSegment,
    status,
    cmBucket,
    statusFilter,
    cmSubFilter,
    advApplied,
    appliedQ,
    page,
    pageSize,
  ]);

  const { data, isLoading } = useRcocList(params);
  const cmBucketCounts = useMemo(
    () =>
      bucketCountsFromTabCounts(data?.tabCounts, {
        role: isBaSectionHead ? "BA_SECTION_HEAD" : "CASE_MANAGER",
      }),
    [data?.tabCounts, isBaSectionHead]
  );

  function onTabChange(next: string) {
    setStatus(next);
    setPage(1);
  }

  function onCmBucketChange(next: CmListBucket) {
    setCmBucket(next);
    setStatusFilter("all");
    setCmSubFilter("all");
    setPage(1);
  }

  function onSearch() {
    setAppliedQ(q);
    setPage(1);
  }

  const cardVariant = usesHubLayout ? "caseManager" : "default";
  const items = data?.items ?? [];
  const listFiltered = usesCmBuckets
    ? isCaseManagerListFiltered({
        cmBucket,
        cmSubFilter,
        statusFilter,
        appliedQ,
        advApplied,
      })
    : isBaListFiltered(status, appliedQ);

  return (
    <>
      {isCaseManager || isBaSectionHead ? (
        <PortalPageHead
          homeHref={`/${locale}`}
          breadcrumb={isBaSectionHead ? tBaSh("breadcrumb") : tCm("breadcrumb")}
          title={isBaSectionHead ? tBaSh("pageTitle") : tCm("pageTitle")}
          subtitle={isBaSectionHead ? tBaSh("pageSubtitle") : tCm("pageSubtitle")}
        />
      ) : (
        <>
          <nav className="figma-hub__crumbs" aria-label="Breadcrumb">
            <Link href={`/${locale}`} className="figma-hub__crumbs-link">
              {tPortal("breadcrumbHome")}
            </Link>
            <span className="text-crumb" aria-hidden>
              /
            </span>
            <span className="figma-hub__crumbs-current--workflow">{t("requestsTitle")}</span>
          </nav>
          <h1 className="figma-hub__page-title">{t("requestsTitle")}</h1>
          <p className="figma-hub__page-subtitle">{t("baSubtitle")}</p>
        </>
      )}

      {isBaSectionHead ? (
        <BaShSegmentTabs
          value={baSegment}
          onChange={(v) => {
            setBaSegment(v);
            setCmBucket("all");
            setCmSubFilter("all");
            setStatusFilter("all");
            setQ("");
            setAppliedQ("");
            setAdvApplied(emptyAdvancedFilters());
            setAdvDraft(emptyAdvancedFilters());
            setPage(1);
          }}
        />
      ) : null}

      <div
        className={
          isCaseManager || isBaSectionHead ? "figma-rcoc-cm-page" : undefined
        }
      >
      {user?.role === "BA_DIRECTOR" && <ReportingMatrixCard />}

      {usesCmBuckets ? (
        <>
          <CmSegmentTabs value={cmBucket} onChange={onCmBucketChange} counts={cmBucketCounts} />
          <CmSubSegmentTabs
            bucket={cmBucket}
            value={cmSubFilter}
            audienceRole={user?.role}
            onChange={(v) => {
              setCmSubFilter(v);
              setPage(1);
            }}
          />
        </>
      ) : (
        <RequestSegmentTabs
          tabs={BA_TABS}
          value={status}
          onChange={onTabChange}
          counts={data?.tabCounts}
        />
      )}

      {usesHubLayout ? (
        <CaseManagerHubFilters
          value={q}
          onChange={setQ}
          onSearch={onSearch}
          statusFilter={statusFilter}
          filterTitle={
            isBaSectionHead ? tBaSh(`filterTitle.${baSegment}`) : undefined
          }
          onStatusFilterChange={(v) => {
            setStatusFilter(v);
            setCmSubFilter("all");
            setPage(1);
          }}
          onMoreFilters={() => {
            setAdvDraft(advApplied);
            setMoreFiltersOpen(true);
          }}
          statusTabs={isBaSectionHead ? BA_SH_HUB_STATUSES : undefined}
        />
      ) : (
        <FigmaHubFilters
          value={q}
          onChange={setQ}
          onSearch={onSearch}
          showNewRequest={canCreate}
          newRequestHref={`/${locale}/ba/requests/new`}
        />
      )}

      {!usesHubLayout && (
        <div className="figma-hub__list-toolbar">
          <p className="figma-hub__list-total">
            {t("totalRequests")}: {data?.total ?? 0}
          </p>
        </div>
      )}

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
              variant={cardVariant}
              assigneeLabel={isBaSectionHead ? tList("assignedApSh") : undefined}
            />
          ))}
        </div>
      )}

      {data && (
        <HubPagination
          page={data.page}
          limit={data.limit}
          total={data.total}
          onChange={setPage}
          variant={usesHubLayout ? "spread" : "center"}
        />
      )}

      {usesHubLayout && canCreate && (
        <HubStickyCreateBar href={`/${locale}/ba/requests/new`} />
      )}

      {usesHubLayout && (
        <HubMoreFiltersSheet
          open={moreFiltersOpen}
          draft={advDraft}
          onChange={setAdvDraft}
          onClose={() => setMoreFiltersOpen(false)}
          onClear={() => setAdvDraft(emptyAdvancedFilters())}
          requestStatusTabs={isBaSectionHead ? BA_SH_HUB_STATUSES : undefined}
          onApply={() => {
            setAdvApplied(advDraft);
            setMoreFiltersOpen(false);
            setPage(1);
          }}
        />
      )}
      </div>
    </>
  );
}