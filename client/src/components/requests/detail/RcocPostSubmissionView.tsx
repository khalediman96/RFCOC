"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import type { RcocRequest } from "@/types/rcoc.types";
import type { HouseholdSearchResult } from "@/types/household.types";
import {
  normalizeStep2FormState,
  isStep2FormState,
  type Step2FormState,
} from "@/types/wizardChange.types";
import { householdService } from "@/services/household.service";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { WizardStep3Review } from "@/components/requests/wizard/WizardStep3Review";
import { RcocApprovalTrailTable } from "@/components/requests/detail/RcocApprovalTrailTable";
import { BaSectionHeadDecisionCard } from "@/components/requests/detail/BaSectionHeadDecisionCard";
import { useBaSectionHeadDecision } from "@/components/requests/detail/useBaSectionHeadDecision";
import { ApSectionHeadDecisionCard } from "@/components/requests/detail/ApSectionHeadDecisionCard";
import { useApSectionHeadDecision } from "@/components/requests/detail/useApSectionHeadDecision";
import { useAuth } from "@/hooks/useAuth";
import { RcocOutcomeFooter } from "@/components/requests/detail/RcocOutcomeFooter";
import { latestRejectionComment, resolveRcocOutcomeView } from "@/lib/rcocOutcomeView";
import { outcomeAlertBandModifier, outcomeAlertKind } from "@/lib/rcocRequestReviewLayout";
import { displayRequestNumber } from "@/lib/formatters";
import { rcocListStatusChipClass, rcocListStatusLabelKey } from "@/lib/rcocDisplayStatus";
import { buildWaitingOpenCocAlert } from "@/lib/waitingOpenCocAlert";
import { buildMergedOpenCocAlert } from "@/lib/mergedOpenCocAlert";
import { cn } from "@/lib/utils";

function assignedBaSectionHeadName(rcoc: RcocRequest): string {
  const assigned = rcoc.assignedBaSectionHeadId;
  if (assigned && typeof assigned === "object" && assigned.name) return assigned.name;
  const createdBy = rcoc.createdByUserId;
  if (createdBy && typeof createdBy === "object") {
    const dsh = createdBy.directSectionHeadId;
    if (dsh && typeof dsh === "object" && dsh.name) return dsh.name;
  }
  return "—";
}

function createdByUserId(rcoc: RcocRequest): string | null {
  const created = rcoc.createdByUserId;
  if (typeof created === "string") return created;
  if (created && typeof created === "object" && created._id) return created._id;
  return null;
}

export function RcocPostSubmissionView({
  rcoc,
  onAfterDecision,
  listHref: listHrefProp,
  breadcrumbLabel,
}: {
  rcoc: RcocRequest;
  onAfterDecision?: () => void;
  /** Override list back-link (Applications uses /applications/requests). */
  listHref?: string;
  breadcrumbLabel?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("rcocOutcome");
  const tBaShDecision = useTranslations("decisions.baSh");
  const tApShDecision = useTranslations("decisions.apSh");
  const tRoot = useTranslations();
  const tOpenCocHold = useTranslations("openCocHoldStatus");
  const tCm = useTranslations("ba.cm");
  const listHref = listHrefProp ?? `/${locale}/ba/requests`;
  const { user, canApproveBA, canPickAP, canForceRelease } = useAuth();

  const viewKey = resolveRcocOutcomeView(rcoc);

  const [household, setHousehold] = useState<HouseholdSearchResult | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingHousehold, setLoadingHousehold] = useState(true);

  const step2Form: Step2FormState | null = useMemo(() => {
    const ws = rcoc.wizardState;
    if (ws?.step2Form && isStep2FormState(ws.step2Form)) {
      return normalizeStep2FormState(ws.step2Form);
    }
    if (rcoc.requestType) {
      return normalizeStep2FormState({
        changes: [
          {
            id: "seed-change",
            requestType: rcoc.requestType,
            hohReason: (rcoc.hohReplacement?.reason as "") ?? "",
            newHoHEmiratesId: rcoc.hohReplacement?.newHoHEmiratesId ?? "",
            beneficiaryEmiratesId: rcoc.beneficiaries?.[0]?.memberEmiratesId ?? "",
            empowermentEmployer: rcoc.empowerment?.empoweringEntity ?? "",
            empowermentSector: rcoc.empowerment?.programName ?? "",
            empowermentJobType: rcoc.empowerment?.empowermentType ?? "",
            empowermentJobTitle: rcoc.empowerment?.referenceNumber ?? "",
            empowermentMonthlySalary: "",
            empowermentWorkDate: rcoc.empowerment?.startDate ?? "",
            empowermentHousingType: "",
            changeJustification: rcoc.justification ?? "",
            changeNotes: rcoc.beneficiaries?.[0]?.changeNotes ?? "",
            attachments: [],
          },
        ],
        activeChangeId: null,
        committedChangeIds: ["seed-change"],
        uploadError: null,
      });
    }
    return null;
  }, [rcoc]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoadingHousehold(true);
      setLoadError(null);
      try {
        const lookup =
          (typeof rcoc.wizardState?.search === "string" && rcoc.wizardState.search) ||
          rcoc.sspNumber;
        const result = await householdService.search(lookup);
        if (!cancelled) setHousehold(result);
      } catch {
        if (!cancelled) setLoadError(t("householdLoadFailed"));
      } finally {
        if (!cancelled) setLoadingHousehold(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [rcoc.sspNumber, rcoc.wizardState?.search, t]);

  const requestNumber = displayRequestNumber(rcoc);
  const sectionHeadName = assignedBaSectionHeadName(rcoc);

  const alertKind = outcomeAlertKind(viewKey);
  const rejectionAlertDetail =
    viewKey === "rejected"
      ? latestRejectionComment(rcoc.approvalTrail ?? []) ?? t("rejected.alertLeadFallback")
      : null;
  const isReturned = viewKey === "returned";
  const pageSubtitle =
    viewKey === "pendingBaSh" ? tCm("pageSubtitle") : t(`${viewKey}.pageSubtitle`);

  const waitingOpenCocAlert = useMemo(() => {
    if (viewKey !== "waitingOpenCoc" || !household) return null;
    return buildWaitingOpenCocAlert(household, (key) => tOpenCocHold(key));
  }, [household, viewKey, tOpenCocHold]);

  const mergedOpenCocAlert = useMemo(() => {
    if (viewKey !== "mergedOpenCoc") return null;
    return buildMergedOpenCocAlert(rcoc, household);
  }, [household, rcoc, viewKey]);

  const showBaDecision =
    canApproveBA &&
    rcoc.status === "PENDING_BA_SECTION_HEAD" &&
    viewKey === "pendingBaSh";

  const baDecision = useBaSectionHeadDecision(
    showBaDecision ? rcoc._id : null,
    () => onAfterDecision?.()
  );

  const apHolderId = rcoc.apHolderId ? String(rcoc.apHolderId) : null;
  const apIsMine = Boolean(apHolderId && user && apHolderId === user.userId);
  const apIsUnassigned = !apHolderId;
  const apPeerLocked = Boolean(apHolderId && user && apHolderId !== user.userId);
  const showApQueue =
    canPickAP && rcoc.status === "PENDING_AP_SECTION_HEAD";
  const showApDecide = showApQueue && apIsMine;
  const showApForce = showApQueue && apPeerLocked && canForceRelease;

  const apDecision = useApSectionHeadDecision(
    showApQueue ? rcoc._id : null,
    () => onAfterDecision?.()
  );

  const creatorId = createdByUserId(rcoc);
  const creatorRole =
    typeof rcoc.createdByUserId === "object" ? rcoc.createdByUserId.role : undefined;
  const pendingBaShowGoToDecision =
    showBaDecision && user?.userId !== creatorId && creatorRole === "CASE_MANAGER";

  if (!viewKey) return null;

  let footerConfirm:
    | {
        label: string;
        disabled: boolean;
        loading?: boolean;
        onClick: () => void;
      }
    | undefined;
  if (showBaDecision) {
    footerConfirm = {
      label: tBaShDecision("confirmDecision"),
      disabled: !baDecision.canSubmit,
      loading: baDecision.submitting,
      onClick: () => void baDecision.submit(),
    };
  } else if (showApDecide) {
    footerConfirm = {
      label: tApShDecision("confirmDecision"),
      disabled: !apDecision.canSubmit,
      loading: apDecision.submitting,
      onClick: () => void apDecision.submit(),
    };
  } else if (showApQueue && apIsUnassigned) {
    footerConfirm = {
      label: tApShDecision("assignToMe"),
      disabled: apDecision.submitting,
      loading: apDecision.submitting,
      onClick: () => void apDecision.pick(),
    };
  } else if (showApForce) {
    footerConfirm = {
      label: tApShDecision("forceRelease"),
      disabled: !apDecision.comment.trim() || apDecision.submitting,
      loading: apDecision.submitting,
      onClick: () => void apDecision.forceRelease(),
    };
  }

  return (
    <>
      <PortalPageHead
        homeHref={`/${locale}`}
        parentBreadcrumb={{
          label: breadcrumbLabel ?? tCm("breadcrumb"),
          href: listHref,
        }}
        breadcrumb={t("requestReviewBreadcrumb")}
        title={requestNumber}
        subtitle={alertKind ? undefined : pageSubtitle}
        backHref={listHref}
        statusChipLabel={tRoot(rcocListStatusLabelKey(rcoc))}
        statusChipClassName={rcocListStatusChipClass(rcoc)}
        outcomeAlert={alertKind}
        outcomeViewKey={
          alertKind === "viewMessage" || alertKind === "pendingBaMatrix" ? viewKey : undefined
        }
        outcomeAlertBandClass={outcomeAlertBandModifier(viewKey)}
        outcomeAlertDetail={rejectionAlertDetail}
        waitingOpenCocAlert={alertKind === "waitingOpenCoc" ? waitingOpenCocAlert : null}
        mergedOpenCocAlert={alertKind === "mergedOpenCoc" ? mergedOpenCocAlert : null}
        pendingBaSectionHeadName={
          viewKey === "pendingBaSh" && sectionHeadName !== "—" ? sectionHeadName : null
        }
        pendingBaShowGoToDecision={pendingBaShowGoToDecision}
      />

      <div className={cn("figma-rcoc-outcome-page", "figma-rcoc-outcome-page--review")}>
        {loadingHousehold ? (
          <div className="figma-wizard-lookup-loader" role="status">
            <Loader2 className="figma-wizard-lookup-loader__icon" aria-hidden strokeWidth={2} />
          </div>
        ) : loadError ? (
          <p className="text-muted">{loadError}</p>
        ) : household && step2Form ? (
          <WizardStep3Review household={household} step2Form={step2Form} error={null} />
        ) : null}

        {showBaDecision ? (
          <BaSectionHeadDecisionCard
            choice={baDecision.choice}
            onChoiceChange={baDecision.setChoice}
            comment={baDecision.comment}
            onCommentChange={baDecision.setComment}
            needsComment={baDecision.needsComment}
            error={baDecision.error}
          />
        ) : null}

        {showApDecide ? (
          <ApSectionHeadDecisionCard
            mode="decide"
            choice={apDecision.choice}
            onChoiceChange={apDecision.setChoice}
            comment={apDecision.comment}
            onCommentChange={apDecision.setComment}
            needsComment={apDecision.needsComment}
            error={apDecision.error}
          />
        ) : null}

        {showApForce ? (
          <ApSectionHeadDecisionCard
            mode="forceRelease"
            choice={null}
            onChoiceChange={() => undefined}
            comment={apDecision.comment}
            onCommentChange={apDecision.setComment}
            needsComment
            error={apDecision.error}
          />
        ) : null}

        {showApDecide ? (
          <div className="figma-rcoc-ba-decision-card__actions">
            <button
              type="button"
              className="figma-rcoc-ba-decision-card__submit figma-rcoc-ba-decision-card__submit--secondary"
              disabled={apDecision.submitting}
              onClick={() => void apDecision.release()}
            >
              {tApShDecision("release")}
            </button>
          </div>
        ) : null}

        {rcoc.approvalTrail?.length ? (
          <RcocApprovalTrailTable trail={rcoc.approvalTrail} />
        ) : null}
      </div>

      <RcocOutcomeFooter
        listHref={listHref}
        variant={isReturned ? "returned" : "default"}
        editResubmitHref={
          isReturned ? `/${locale}/ba/requests/new?draftId=${rcoc._id}` : undefined
        }
        confirmDecision={footerConfirm}
      />
    </>
  );
}