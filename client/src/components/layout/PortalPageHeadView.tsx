"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Home,
  Info,
  AlertCircle,
  XCircle,
  Clock3,
  BadgeCheck,
  AlertTriangle,
  GitBranch,
  ArrowUpRight,
} from "lucide-react";
import type { RcocOutcomeViewKey } from "@/lib/rcocOutcomeView";
import { openCocDetailHref } from "@/lib/openCocLinks";
import { cn } from "@/lib/utils";
import type { PortalPageHeadData } from "./PortalPageHead";
import { scrollToBaSectionHeadDecision } from "@/lib/scrollToBaDecision";

export function PortalPageHeadView({ data }: { data: PortalPageHeadData }) {
  const locale = useLocale();
  const tHousehold = useTranslations("wizard.householdResult");
  const tDraft = useTranslations("wizard.draftSaved");
  const tOutcomePending = useTranslations("rcocOutcome.pendingBaSh");
  const tOutcomeReturned = useTranslations("rcocOutcome.returned");
  const tOutcomeRejected = useTranslations("rcocOutcome.rejected");
  const tOutcomeWaiting = useTranslations("rcocOutcome.waitingOpenCoc");
  const tOutcomeMerged = useTranslations("rcocOutcome.mergedOpenCoc");
  const tOutcome = useTranslations("rcocOutcome");
  const BackArrow = locale === "ar" ? ArrowRight : ArrowLeft;

  function viewMessageIcon(viewKey: RcocOutcomeViewKey) {
    switch (viewKey) {
      case "rejected":
        return XCircle;
      case "cocCreated":
        return BadgeCheck;
      case "waitingOpenCoc":
      case "mergedOpenCoc":
      case "cocUnderQc":
        return Clock3;
      default:
        return Info;
    }
  }

  return (
    <>
      <div className="dashboard-shell figma-hub__page-head-band bg-panel">
        <div className="dashboard-inner figma-hub__page-head-inner">
          <nav className="figma-hub__crumbs figma-hub__crumbs--header" aria-label="Breadcrumb">
            <Link href={data.homeHref} className="figma-hub__crumbs-home" aria-label="Home">
              <Home className="size-3.5 text-primary" strokeWidth={2.25} />
            </Link>
            <ChevronRight className="size-3.5 text-crumb" aria-hidden />
            {data.parentBreadcrumb ? (
              <>
                <Link
                  href={data.parentBreadcrumb.href}
                  className="figma-hub__crumbs-link figma-hub__crumbs-link--workflow"
                >
                  {data.parentBreadcrumb.label}
                </Link>
                <ChevronRight className="size-3.5 text-crumb" aria-hidden />
                <span className="figma-hub__crumbs-current--muted">{data.breadcrumb}</span>
              </>
            ) : (
              <span className="figma-hub__crumbs-current--workflow">{data.breadcrumb}</span>
            )}
          </nav>
          <div className="figma-hub__page-title-row figma-hub__page-title-row--outcome">
            <div className="figma-hub__page-title-row-main">
              {data.backHref ? (
                <Link
                  href={data.backHref}
                  className="figma-hub__page-back"
                  aria-label="Back"
                >
                  <BackArrow className="size-6 text-earth" strokeWidth={2} />
                </Link>
              ) : null}
              <h1 className="figma-hub__page-title figma-hub__page-title--header">{data.title}</h1>
            </div>
            {data.statusChipLabel ? (
              <span
                className={cn(
                  "figma-status-chip figma-rcoc-outcome-head-chip",
                  data.statusChipClassName
                )}
              >
                {data.statusChipLabel}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {data.subtitle ? (
        <div className="dashboard-shell figma-hub__page-subtitle-band bg-panel">
          <div className="dashboard-inner">
            <p className="figma-hub__page-subtitle figma-hub__page-subtitle--band">
              {data.subtitle}
            </p>
          </div>
        </div>
      ) : null}
      {data.draftSavedRequestNumber ? (
        <div className="dashboard-shell figma-hub__draft-saved-band bg-panel">
          <div className="dashboard-inner">
            <div className="figma-wizard-draft-saved-banner" role="status">
              <Info className="figma-wizard-draft-saved-banner__icon" aria-hidden strokeWidth={2} />
              <p className="figma-wizard-draft-saved-banner__text">
                <span className="figma-wizard-draft-saved-banner__label">{tDraft("label")}</span>
                <span className="figma-wizard-draft-saved-banner__id">{data.draftSavedRequestNumber}</span>
              </p>
            </div>
          </div>
        </div>
      ) : null}
      {data.outcomeAlert === "pendingBaMatrix" ||
      data.outcomeAlert === "returnedToCm" ||
      data.outcomeAlert === "rejectedCoC" ||
      data.outcomeAlert === "waitingOpenCoc" ||
      data.outcomeAlert === "mergedOpenCoc" ||
      data.outcomeAlert === "viewMessage" ||
      data.outcomeAlertMessage ? (
        <div className="dashboard-shell figma-hub__outcome-alert-band">
          <div
            className={cn(
              "dashboard-inner figma-hub__outcome-alert-band__inner",
              data.outcomeAlertBandClass
            )}
          >
            {data.outcomeAlert === "returnedToCm" ? (
              <div className="figma-rcoc-returned-banner" role="status">
                <div className="figma-rcoc-returned-banner__tile">
                  <AlertCircle
                    className="figma-rcoc-returned-banner__icon"
                    aria-hidden
                    strokeWidth={1.5}
                  />
                  <div className="figma-rcoc-returned-banner__text">
                    <p className="figma-rcoc-returned-banner__title">{tOutcomeReturned("alertTitle")}</p>
                    <p className="figma-rcoc-returned-banner__lead">{tOutcomeReturned("alertLead")}</p>
                  </div>
                </div>
              </div>
            ) : data.outcomeAlert === "rejectedCoC" ? (
              <div className="figma-rcoc-rejected-banner" role="alert">
                <div className="figma-rcoc-rejected-banner__tile">
                  <AlertTriangle
                    className="figma-rcoc-rejected-banner__icon"
                    aria-hidden
                    strokeWidth={1.5}
                  />
                  <div className="figma-rcoc-rejected-banner__text">
                    <p className="figma-rcoc-rejected-banner__title">{tOutcomeRejected("alertTitle")}</p>
                    {data.outcomeAlertDetail ? (
                      <p className="figma-rcoc-rejected-banner__lead">{data.outcomeAlertDetail}</p>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : data.outcomeAlert === "waitingOpenCoc" ? (
              <div className="figma-rcoc-waiting-open-coc-banner" role="status">
                <div className="figma-rcoc-waiting-open-coc-banner__tile">
                  <AlertCircle
                    className="figma-rcoc-waiting-open-coc-banner__icon"
                    aria-hidden
                    strokeWidth={1.5}
                  />
                  <div className="figma-rcoc-waiting-open-coc-banner__text">
                    <p className="figma-rcoc-waiting-open-coc-banner__title">
                      {tOutcomeWaiting("alertTitle")}
                    </p>
                    <p className="figma-rcoc-waiting-open-coc-banner__lead">
                      {data.waitingOpenCocAlert
                        ? tOutcomeWaiting("alertLeadWithStatus", {
                            statusLine: data.waitingOpenCocAlert.statusLine,
                          })
                        : tOutcomeWaiting("alertLeadLoading")}
                    </p>
                    {data.waitingOpenCocAlert ? (
                      <div className="figma-rcoc-waiting-open-coc-banner__footer">
                        {data.waitingOpenCocAlert.openCocHrefNumber ? (
                          <Link
                            href={openCocDetailHref(
                              locale,
                              data.waitingOpenCocAlert.openCocHrefNumber
                            )}
                            className="figma-rcoc-waiting-open-coc-banner__link"
                          >
                            {data.waitingOpenCocAlert.openCocNumber}
                          </Link>
                        ) : (
                          <span className="figma-rcoc-waiting-open-coc-banner__ref">
                            {data.waitingOpenCocAlert.openCocNumber}
                          </span>
                        )}
                        <span
                          className={cn(
                            "figma-status-chip figma-status-chip--awaiting",
                            "figma-rcoc-waiting-open-coc-banner__chip"
                          )}
                        >
                          {tOutcomeWaiting("openCocBadge")}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : data.outcomeAlert === "mergedOpenCoc" ? (
              <div className="figma-rcoc-merged-open-coc-banner" role="status">
                <div className="figma-rcoc-merged-open-coc-banner__tile">
                  <div className="figma-rcoc-merged-open-coc-banner__head">
                    <GitBranch
                      className="figma-rcoc-merged-open-coc-banner__icon"
                      aria-hidden
                      strokeWidth={1.5}
                    />
                    <div className="figma-rcoc-merged-open-coc-banner__text">
                      <p className="figma-rcoc-merged-open-coc-banner__title">
                        {tOutcomeMerged("alertTitle")}
                      </p>
                      <p className="figma-rcoc-merged-open-coc-banner__lead">
                        {tOutcomeMerged("alertLead")}
                      </p>
                    </div>
                  </div>
                  {data.mergedOpenCocAlert ? (
                    <div className="figma-rcoc-merged-open-coc-banner__footer">
                      <div className="figma-rcoc-merged-open-coc-banner__meta">
                        {data.mergedOpenCocAlert.openCocHrefNumber ? (
                          <Link
                            href={openCocDetailHref(
                              locale,
                              data.mergedOpenCocAlert.openCocHrefNumber
                            )}
                            className="figma-rcoc-merged-open-coc-banner__link"
                          >
                            {data.mergedOpenCocAlert.openCocNumber}
                          </Link>
                        ) : (
                          <span className="figma-rcoc-merged-open-coc-banner__ref">
                            {data.mergedOpenCocAlert.openCocNumber}
                          </span>
                        )}
                        <span className="figma-rcoc-merged-open-coc-banner__qc-chip">
                          {tOutcomeMerged("underQcBadge")}
                        </span>
                      </div>
                      {data.mergedOpenCocAlert.openCocHrefNumber ? (
                        <Link
                          href={openCocDetailHref(
                            locale,
                            data.mergedOpenCocAlert.openCocHrefNumber
                          )}
                          className="figma-rcoc-merged-open-coc-banner__open-btn"
                        >
                          <span>{tOutcomeMerged("openCocCta")}</span>
                          <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-6" />
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : data.outcomeAlert === "viewMessage" && data.outcomeViewKey ? (
              (() => {
                const viewKey = data.outcomeViewKey;
                const Icon = viewMessageIcon(viewKey);
                return (
                  <div
                    className={cn(
                      "figma-rcoc-outcome-info-banner",
                      `figma-rcoc-outcome-info-banner--${viewKey}`
                    )}
                    role="status"
                  >
                    <Icon className="figma-rcoc-outcome-info-banner__icon" aria-hidden strokeWidth={2} />
                    <div className="figma-rcoc-outcome-info-banner__text">
                      <p className="figma-rcoc-outcome-info-banner__title">
                        {tOutcome(`${viewKey}.heroTitle`)}
                      </p>
                      <p className="figma-rcoc-outcome-info-banner__lead">
                        {tOutcome(`${viewKey}.heroLead`)}
                      </p>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="figma-rcoc-pending-ba-banner" role="status">
                <AlertCircle className="figma-rcoc-pending-ba-banner__icon" aria-hidden strokeWidth={2} />
                {data.outcomeAlert === "pendingBaMatrix" &&
                data.outcomeViewKey === "cocUnderQc" ? (
                  <p className="figma-rcoc-pending-ba-banner__message">
                    <span className="figma-rcoc-pending-ba-banner__title-line">
                      {tOutcome("cocUnderQc.alertTitle")}
                    </span>{" "}
                    <span className="figma-rcoc-pending-ba-banner__body">
                      {tOutcome("cocUnderQc.alertLead")}
                    </span>
                  </p>
                ) : (
                  <p>
                    {data.outcomeAlert === "pendingBaMatrix" ? (
                      data.pendingBaShowGoToDecision ? (
                        data.pendingBaSectionHeadName ? (
                          tOutcomePending.rich("matrixBannerRichWithGo", {
                            name: data.pendingBaSectionHeadName,
                            emphasis: (chunks) => (
                              <span className="figma-rcoc-pending-ba-banner__name">{chunks}</span>
                            ),
                            goToDecision: (chunks) => (
                              <button
                                type="button"
                                className="figma-rcoc-pending-ba-banner__decision-link"
                                onClick={scrollToBaSectionHeadDecision}
                              >
                                {chunks}
                              </button>
                            ),
                          })
                        ) : (
                          tOutcomePending.rich("matrixBannerNoNameWithGo", {
                            goToDecision: (chunks) => (
                              <button
                                type="button"
                                className="figma-rcoc-pending-ba-banner__decision-link"
                                onClick={scrollToBaSectionHeadDecision}
                              >
                                {chunks}
                              </button>
                            ),
                          })
                        )
                      ) : data.pendingBaSectionHeadName ? (
                        tOutcomePending.rich("matrixBannerRich", {
                          name: data.pendingBaSectionHeadName,
                          emphasis: (chunks) => (
                            <span className="figma-rcoc-pending-ba-banner__name">{chunks}</span>
                          ),
                        })
                      ) : (
                        tOutcomePending("matrixBannerNoName")
                      )
                    ) : (
                      data.outcomeAlertMessage
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : null}
      {data.householdFoundBanner ? (
        <div className="dashboard-shell figma-hub__found-banner-band bg-panel">
          <div className="dashboard-inner">
            <div className="figma-wizard-found-banner" role="status">
              <CheckCircle2 className="shrink-0" aria-hidden strokeWidth={2} />
              <p>{tHousehold("found")}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}