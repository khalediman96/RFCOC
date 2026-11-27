"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRcocDetail } from "@/hooks/useRcocDetail";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { RcocPostSubmissionView } from "@/components/requests/detail/RcocPostSubmissionView";

export default function ApRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const locale = useLocale();
  const t = useTranslations("ap");
  const { data: rcoc, refetch, isLoading } = useRcocDetail(id);
  const listHref = `/${locale}/applications/requests`;

  if (isLoading || !rcoc) {
    return (
      <>
        <PortalPageHead
          homeHref={`/${locale}`}
          parentBreadcrumb={{ label: t("breadcrumb"), href: listHref }}
          breadcrumb="…"
          title="…"
          backHref={listHref}
        />
        <p className="figma-rcoc-outcome-page text-muted">Loading…</p>
      </>
    );
  }

  return (
    <RcocPostSubmissionView
      rcoc={rcoc}
      onAfterDecision={() => refetch()}
      listHref={listHref}
      breadcrumbLabel={t("breadcrumb")}
    />
  );
}