"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatDateTimeTrail } from "@/lib/formatters";
import type { OpenCocDetail } from "@/types/coc.types";
import { openCocRequestHref } from "@/lib/openCocLinks";

export function OpenCocBanner({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail");
  const tTypes = useTranslations("requestTypes");
  const tHold = useTranslations("openCocHoldStatus");
  const locale = useLocale();

  const reasonLabels = detail.reasons.map((r) => {
    try {
      return tTypes(r as "REPLACE_HOH");
    } catch {
      return String(r);
    }
  });

  const channelLabel =
    detail.submittedChannel === "caseManager"
      ? t("channel.caseManager")
      : detail.submittedChannel === "portalUser"
        ? t("channel.portalUser")
        : t("channel.system");

  const statusLabel =
    detail.process.status && detail.process.status !== "NONE"
      ? tHold(detail.process.status)
      : t("underQc");

  return (
    <section className="figma-open-coc-banner" aria-labelledby="open-coc-banner-title">
      <p id="open-coc-banner-title" className="figma-open-coc-banner__lead">
        {t("createdForReasons")}
      </p>

      {reasonLabels.length > 0 ? (
        <div className="figma-open-coc-banner__chips">
          {reasonLabels.map((label) => (
            <span key={label} className="figma-open-coc-banner__reason-chip">
              {label}
            </span>
          ))}
        </div>
      ) : (
        <div className="figma-open-coc-banner__chips">
          <span className="figma-open-coc-banner__reason-chip">{t("reasonFallback")}</span>
        </div>
      )}

      <p className="figma-open-coc-banner__comments-label">{t("comments")}</p>
      <div className="figma-open-coc-banner__comments">{detail.comments}</div>

      <p className="figma-open-coc-banner__submitted">
        <span>{t("submittedBy")} </span>
        <strong>
          {detail.submittedBy} · {channelLabel}
        </strong>
      </p>

      <div className="figma-open-coc-banner__linked">
        <div className="figma-open-coc-banner__linked-head">
          <h2 className="figma-open-coc-banner__linked-title">{t("linkedTitle")}</h2>
          <span className="figma-open-coc-banner__new-chip">{t("newBadge")}</span>
        </div>

        {detail.linkedRequests.length === 0 ? (
          <p className="figma-open-coc-banner__empty">{t("noLinked")}</p>
        ) : (
          <div className="figma-open-coc-banner__table" role="table">
            <div className="figma-open-coc-banner__thead" role="row">
              <span role="columnheader">{t("colRequest")}</span>
              <span role="columnheader">{t("colChangeTypes")}</span>
              <span role="columnheader">{t("colApprovedBy")}</span>
              <span role="columnheader">{t("colHowLinked")}</span>
            </div>
            {detail.linkedRequests.map((row) => {
              const typeLabel = row.requestType
                ? (() => {
                    try {
                      return tTypes(row.requestType as "REPLACE_HOH");
                    } catch {
                      return String(row.requestType);
                    }
                  })()
                : "—";
              const how =
                row.howLinked === "mergedDuringQc"
                  ? t("how.mergedDuringQc")
                  : t("how.sourceRequest");
              return (
                <div key={row._id} className="figma-open-coc-banner__trow" role="row">
                  <div role="cell" className="figma-open-coc-banner__req-cell">
                    <Link
                      href={openCocRequestHref(locale, row._id)}
                      className="figma-open-coc-banner__req-link"
                    >
                      <span>{row.requestNumber}</span>
                      <ArrowUpRight className="size-5" strokeWidth={1.75} aria-hidden />
                    </Link>
                    <span
                      className={
                        row.infoChip === "newInformation"
                          ? "figma-open-coc-banner__info-chip"
                          : "figma-open-coc-banner__source-chip"
                      }
                    >
                      {row.infoChip === "newInformation"
                        ? t("infoChip.newInformation")
                        : t("infoChip.source")}
                    </span>
                  </div>
                  <div role="cell">{typeLabel}</div>
                  <div role="cell">
                    {row.approvedByAp
                      ? `${row.approvedByAp.name} · ${formatDateTimeTrail(row.approvedByAp.at)}`
                      : "—"}
                  </div>
                  <div role="cell" className="figma-open-coc-banner__how">
                    {how}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="figma-open-coc-banner__process-grid">
        <article className="figma-open-coc-banner__process-card">
          <h3 className="figma-open-coc-banner__process-title">{t("requestProcess")}</h3>
          <div className="figma-open-coc-banner__process-row">
            <div>
              <p className="figma-open-coc-banner__field-label">{t("requestProcess")}</p>
              <p className="figma-open-coc-banner__field-value">{t("process.cocFromAssessor")}</p>
            </div>
            <div>
              <p className="figma-open-coc-banner__field-label">{t("cocType")}</p>
              <p className="figma-open-coc-banner__field-value">{t("process.cocRegular")}</p>
            </div>
          </div>
          <div className="figma-open-coc-banner__process-status">
            <p className="figma-open-coc-banner__field-label">{t("status")}</p>
            <span className="figma-open-coc-banner__status-chip">{statusLabel}</span>
          </div>
        </article>

        <article className="figma-open-coc-banner__process-card">
          <h3 className="figma-open-coc-banner__process-title">{t("waitingTitle")}</h3>
          <p className="figma-open-coc-banner__waiting-queue">{detail.process.waitingQueue}</p>
          <p className="figma-open-coc-banner__waiting-assignee">
            [{detail.process.waitingAssignee}]
          </p>
        </article>
      </div>

    </section>
  );
}