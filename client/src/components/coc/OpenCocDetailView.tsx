"use client";

import { useLocale, useTranslations } from "next-intl";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { OpenCocSummaryStrip } from "@/components/coc/OpenCocSummaryStrip";
import { OpenCocBanner } from "@/components/coc/OpenCocBanner";
import { OpenCocReviewDashboard } from "@/components/coc/OpenCocReviewDashboard";
import { OpenCocDocumentsShell } from "@/components/coc/OpenCocDocumentsShell";
import { RcocOutcomeFooter } from "@/components/requests/detail/RcocOutcomeFooter";
import type { OpenCocDetail } from "@/types/coc.types";

export function OpenCocDetailView({
  detail,
  backHref,
}: {
  detail: OpenCocDetail;
  backHref: string;
}) {
  const locale = useLocale();
  const t = useTranslations("openCocDetail");
  const tHold = useTranslations("openCocHoldStatus");

  const statusChip =
    detail.status && detail.status !== "NONE" ? tHold(detail.status) : t("underQc");

  return (
    <>
      <PortalPageHead
        homeHref={`/${locale}`}
        parentBreadcrumb={{ label: t("breadcrumb"), href: backHref }}
        breadcrumb={detail.cocNumber}
        title={detail.applicantName}
        subtitle={t("pageSubtitle")}
        backHref={backHref}
        statusChipLabel={statusChip}
        statusChipClassName="figma-status-chip--merged-open-coc"
      />

      <div className="figma-open-coc-page">
        <OpenCocSummaryStrip detail={detail} />
        <OpenCocBanner detail={detail} />
        <OpenCocReviewDashboard detail={detail} />
        <OpenCocDocumentsShell detail={detail} />
      </div>

      <RcocOutcomeFooter listHref={backHref} />
    </>
  );
}