"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { OpenCocIcon } from "@/components/coc/OpenCocIcon";
import { formatDateDMY } from "@/lib/formatters";
import { OPEN_COC_ICONS } from "@/lib/openCocIcons";
import type { OpenCocDetail } from "@/types/coc.types";

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="figma-open-coc-info-row">
      <span className="figma-open-coc-info-row__icon" aria-hidden>
        {icon}
      </span>
      <span className="figma-open-coc-info-row__text">
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function AccentedPanel({
  children,
  tone = "orange",
  className = "",
}: {
  children: ReactNode;
  tone?: "orange" | "green";
  className?: string;
}) {
  return (
    <article className={`figma-open-coc-accent-card ${className}`} data-tone={tone}>
      <span className="figma-open-coc-accent-card__bar" aria-hidden />
      {children}
    </article>
  );
}

function StatusCard({
  title,
  value,
  tone,
  icon,
  children,
  footer,
}: {
  title: string;
  value: string;
  tone: "green" | "orange";
  icon: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <AccentedPanel tone={tone} className="figma-open-coc-status-card">
      <div className="figma-open-coc-status-card__inner">
        <div className="figma-open-coc-status-card__head">
          <span className="figma-open-coc-status-card__icon" aria-hidden>
            {icon}
          </span>
          <div>
            <small>{title}</small>
            <h3 data-tone={tone}>{value}</h3>
          </div>
        </div>
        <div className="figma-open-coc-status-card__body">
          <div className="figma-open-coc-status-card__content">{children}</div>
          {footer ? <div className="figma-open-coc-status-card__footer">{footer}</div> : null}
        </div>
      </div>
    </AccentedPanel>
  );
}

function PillButton({
  children,
  disabled,
}: {
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button type="button" className="figma-open-coc-pill" disabled={disabled}>
      {children}
    </button>
  );
}

export function OpenCocReviewDashboard({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail.review");

  const assignedDate = detail.assignedSince
    ? formatDateDMY(detail.assignedSince)
    : "—";

  return (
    <div className="figma-open-coc-content">
      <div className="figma-open-coc-content__row figma-open-coc-content__row--2">
        <article className="figma-open-coc-white-card figma-open-coc-awaiting-card">
          <div className="figma-open-coc-awaiting-card__top">
            <span className="figma-open-coc-awaiting-card__hero-icon" aria-hidden>
              <OpenCocIcon src={OPEN_COC_ICONS.search} size={48} />
            </span>
            <div>
              <h2>{t("awaitingDecision")}</h2>
              <p>{t("awaitingStage")}</p>
            </div>
          </div>
          <p className="figma-open-coc-awaiting-card__since">
            <OpenCocIcon src={OPEN_COC_ICONS.history} size={16} />
            <span>
              {t("assignedSince")} {assignedDate}
            </span>
          </p>
        </article>

        <article className="figma-open-coc-white-card figma-open-coc-meta-card">
          <InfoRow
            icon={<OpenCocIcon src={OPEN_COC_ICONS.newProcess} size={22} />}
            label={t("applicationProcess")}
            value={t("newApplication")}
          />
          <InfoRow
            icon={<OpenCocIcon src={OPEN_COC_ICONS.applicationStatus} size={22} />}
            label={t("applicationStatus")}
            value={t("underQc")}
          />
          <InfoRow
            icon={<OpenCocIcon src={OPEN_COC_ICONS.submissionChannel} size={22} />}
            label={t("submissionChannel")}
            value={detail.channelLabel || "TAMM"}
          />
        </article>
      </div>

      <div className="figma-open-coc-content__row figma-open-coc-content__row--2">
        <AccentedPanel className="figma-open-coc-bank-card">
          <div className="figma-open-coc-bank-card__inner">
            <div className="figma-open-coc-bank-card__title">
              <OpenCocIcon src={OPEN_COC_ICONS.bankStatements} size={36} />
              <b>{t("bankStatementNote")}</b>
            </div>
          </div>
        </AccentedPanel>

        <article className="figma-open-coc-white-card figma-open-coc-case-type-card">
          <InfoRow
            icon={<OpenCocIcon src={OPEN_COC_ICONS.regularCase} size={22} />}
            label={t("caseType")}
            value={t("requestForCoc")}
          />
          <hr />
          <p>{t("caseTypeAutoDetected")}</p>
          <div className="figma-open-coc-case-type-card__actions">
            <button type="button" className="figma-open-coc-link-btn">
              {t("learnWhy")}
            </button>
            <PillButton disabled>{t("changeCaseType")}</PillButton>
          </div>
        </article>
      </div>

      <div className="figma-open-coc-content__row figma-open-coc-content__row--3">
        <StatusCard
          title={t("contractStatus")}
          value={t("contractSigned")}
          tone="green"
          icon={<OpenCocIcon src={OPEN_COC_ICONS.contract} size={26} />}
          footer={
            <>
              <PillButton>{t("viewContract")}</PillButton>
              <button type="button" className="figma-open-coc-manage-disabled" disabled>
                {t("manageContract")}
              </button>
            </>
          }
        >
          <p className="m-0">{t("contractSignedEmiratesId")}</p>
        </StatusCard>

        <StatusCard
          title={t("declarationStatus")}
          value={t("declarationsSigned")}
          tone="green"
          icon={<OpenCocIcon src={OPEN_COC_ICONS.declaration} size={26} />}
          footer={<PillButton>{t("manageDeclarations")}</PillButton>}
        >
          <ul className="figma-open-coc-status-list">
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.declaration} size={16} />
              <span>{t("declSignedCount")}</span>
            </li>
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.members} size={16} />
              <span>{t("declRepresentativeCount")}</span>
            </li>
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.declaration} size={16} />
              <span>{t("declPendingCount")}</span>
            </li>
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.members} size={16} />
              <span>{t("declExcludedCount")}</span>
            </li>
          </ul>
        </StatusCard>

        <StatusCard
          title={t("wealthTestStatus")}
          value={t("wealthNotRequired")}
          tone="orange"
          icon={<OpenCocIcon src={OPEN_COC_ICONS.moneyBag} size={26} />}
        >
          <ul className="figma-open-coc-status-list">
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.moneyBag} size={16} />
              <span>{t("totalStocks")}</span>
            </li>
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.benefitAmount} size={16} />
              <span>{t("totalStockMarketValue")}</span>
            </li>
            <li>
              <OpenCocIcon src={OPEN_COC_ICONS.bankFiles} size={16} />
              <span>{t("noActiveWealthTests")}</span>
            </li>
          </ul>
          <p className="figma-open-coc-wealth-note">
            <OpenCocIcon src={OPEN_COC_ICONS.bankFiles} size={16} />
            <span>{t("wealthManageHint")}</span>
          </p>
        </StatusCard>
      </div>

      <AccentedPanel className="figma-open-coc-site-visit">
        <div className="figma-open-coc-site-visit__main">
          <InfoRow
            icon={<OpenCocIcon src={OPEN_COC_ICONS.siteVisit} size={22} />}
            label={t("siteVisitResults")}
            value={t("notRequired")}
          />
          <PillButton>{t("viewPastVisits")}</PillButton>
        </div>
        <div className="figma-open-coc-site-visit__meta">
          <small>{t("scheduledVisitDate")}</small>
          <b className="figma-open-coc-site-visit__meta-accent">N/A</b>
        </div>
        <div className="figma-open-coc-site-visit__meta">
          <small>{t("lastVisitDate")}</small>
          <b>N/A</b>
        </div>
      </AccentedPanel>
    </div>
  );
}
