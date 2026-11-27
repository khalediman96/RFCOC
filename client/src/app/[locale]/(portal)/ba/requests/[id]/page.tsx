"use client";

import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { useRcocDetail } from "@/hooks/useRcocDetail";
import { useAuth } from "@/hooks/useAuth";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { RcocPostSubmissionView } from "@/components/requests/detail/RcocPostSubmissionView";
import { rcocService } from "@/services/rcoc.service";
import { Button } from "@/components/ui/button";
export default function BaRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("decisions");
  const tCm = useTranslations("ba.cm");
  const { data: rcoc, refetch, isLoading } = useRcocDetail(id);
  const { user, canReassign } = useAuth();
  const listHref = `/${locale}/ba/requests`;

  useEffect(() => {
    if (!rcoc) return;
    if (rcoc.status === "IN_PREPARATION" && user?.userId === rcoc.createdByUserId) {
      router.replace(`/${locale}/ba/requests/new?draftId=${id}`);
    }
  }, [rcoc, user?.userId, locale, id, router]);

  if (isLoading || !rcoc) {
    return (
      <>
        <PortalPageHead
          homeHref={`/${locale}`}
          parentBreadcrumb={{ label: tCm("breadcrumb"), href: listHref }}
          breadcrumb="…"
          title="…"
          backHref={listHref}
        />
        <p className="figma-rcoc-outcome-page text-muted">Loading…</p>
      </>
    );
  }

  if (rcoc.status === "IN_PREPARATION") {
    return (
      <p className="figma-rcoc-outcome-page text-muted">Loading…</p>
    );
  }

  const showReassign =
    canReassign &&
    ["PENDING_BA_SECTION_HEAD", "RETURNED_TO_CM"].includes(rcoc.status);

  return (
    <>
      <RcocPostSubmissionView rcoc={rcoc} onAfterDecision={() => refetch()} />

      {showReassign ? (
        <div className="figma-rcoc-outcome-page">
          <Button
            variant="outline"
            onClick={() =>
              rcocService
                .baReassign(id, "ba-section-head", "Director reassignment (demo)")
                .then(() => refetch())
            }
          >
            {t("reassign")}
          </Button>
        </div>
      ) : null}
    </>
  );
}