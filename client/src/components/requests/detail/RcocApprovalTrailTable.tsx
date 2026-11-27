"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { ApprovalTrailEntry } from "@/types/rcoc.types";
import { formatDateTime } from "@/lib/formatters";
import { trailToDisplayRows, type ApprovalTrailRow } from "@/lib/approvalTrailDisplay";
import { RcocTrailCommentsSheet } from "@/components/requests/detail/RcocTrailCommentsSheet";
import { RcocReviewAccordion } from "@/components/requests/detail/RcocReviewAccordion";

type SheetState =
  | { open: false }
  | { open: true; mode: "single"; row: ApprovalTrailRow }
  | { open: true; mode: "all" };

export function RcocApprovalTrailTable({ trail }: { trail: ApprovalTrailEntry[] }) {
  const t = useTranslations("rcocOutcome.approvalTrail");
  const locale = useLocale();
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheet, setSheet] = useState<SheetState>({ open: false });

  const rows = useMemo(() => trailToDisplayRows(trail), [trail]);

  const sheetRows =
    sheet.open && sheet.mode === "single" ? [sheet.row] : rows;

  return (
    <>
      <RcocReviewAccordion
        title={t("sectionTitle")}
        open={panelOpen}
        onToggle={() => setPanelOpen((v) => !v)}
      >
        <div className="figma-rcoc-approval-trail__toolbar">
          <button
            type="button"
            className="figma-rcoc-approval-trail__view-all-btn"
            onClick={() => setSheet({ open: true, mode: "all" })}
          >
            {t("viewAllComments")}
          </button>
        </div>
        <div
          className="figma-rcoc-approval-trail__table-wrap"
          role="region"
          aria-label={t("sectionTitle")}
        >
          <table className="figma-rcoc-approval-trail__table">
            <thead>
              <tr>
                <th scope="col">{t("columns.action")}</th>
                <th scope="col">{t("columns.by")}</th>
                <th scope="col">{t("columns.role")}</th>
                <th scope="col">{t("columns.dateTime")}</th>
                <th scope="col">{t("columns.comment")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{t(`actions.${row.actionKey}` as "actions.created")}</td>
                  <td>{row.by}</td>
                  <td>{t(`roles.${row.roleKey}` as "roles.caseManager")}</td>
                  <td>{formatDateTime(row.at, locale)}</td>
                  <td>
                    <button
                      type="button"
                      className="figma-rcoc-approval-trail__view-link"
                      onClick={() => setSheet({ open: true, mode: "single", row })}
                    >
                      {t("view")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RcocReviewAccordion>

      <RcocTrailCommentsSheet
        open={sheet.open}
        mode={sheet.open ? sheet.mode : "single"}
        rows={sheetRows}
        onClose={() => setSheet({ open: false })}
      />
    </>
  );
}