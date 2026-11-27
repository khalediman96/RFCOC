"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ApprovalTrailRow } from "@/lib/approvalTrailDisplay";
import { formatDateTimeTrail } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export function RcocTrailCommentsSheet({
  open,
  mode,
  rows,
  onClose,
}: {
  open: boolean;
  mode: "single" | "all";
  rows: ApprovalTrailRow[];
  onClose: () => void;
}) {
  const t = useTranslations("rcocOutcome.commentSheet");
  const tTrail = useTranslations("rcocOutcome.approvalTrail");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || mode !== "all") return;
    const next: Record<string, boolean> = {};
    rows.forEach((row) => {
      next[row.id] = true;
    });
    setExpanded(next);
  }, [open, mode, rows]);

  const copyText = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
  }, []);

  if (!open) return null;

  const title = mode === "single" ? t("singleTitle") : t("allTitle");
  const displayRows = mode === "single" ? rows.slice(0, 1) : rows;
  const singleRow = mode === "single" ? displayRows[0] : undefined;

  return (
    <div
      className={cn(
        "hub-sidesheet figma-rcoc-comment-sheet",
        mode === "single" && "figma-rcoc-comment-sheet--single",
        mode === "all" && "figma-rcoc-comment-sheet--all"
      )}
      role="dialog"
      aria-modal
      aria-labelledby="rcoc-comment-sheet-title"
    >
      <button type="button" className="hub-sidesheet__backdrop" aria-label={t("close")} onClick={onClose} />
      <aside className="hub-sidesheet__panel figma-rcoc-comment-sheet__panel">
        <header className="hub-sidesheet__header figma-rcoc-comment-sheet__header">
          <div>
            <h2 id="rcoc-comment-sheet-title" className="hub-sidesheet__title figma-rcoc-comment-sheet__title">
              {title}
            </h2>
            <p className="hub-sidesheet__subtitle figma-rcoc-comment-sheet__subtitle">{t("subtitle")}</p>
          </div>
          <button type="button" className="hub-sidesheet__close" onClick={onClose} aria-label={t("close")}>
            <X className="size-6" aria-hidden strokeWidth={2} />
          </button>
        </header>

        <div className="hub-sidesheet__body figma-rcoc-comment-sheet__body">
          {displayRows.length === 0 ? (
            <p className="figma-rcoc-comment-sheet__empty">{t("allEmpty")}</p>
          ) : null}

          {singleRow ? (
            <SingleCommentBody
              row={singleRow}
              actionLabel={tTrail(`actions.${singleRow.actionKey}` as "actions.created")}
              roleLabel={tTrail(`roles.${singleRow.roleKey}` as "roles.caseManager")}
              t={t}
              onCopy={copyText}
            />
          ) : null}

          {mode === "all"
            ? displayRows.map((row) => (
                <AllCommentsAccordion
                  key={row.id}
                  row={row}
                  actionLabel={tTrail(`actions.${row.actionKey}` as "actions.created")}
                  roleLabel={tTrail(`roles.${row.roleKey}` as "roles.caseManager")}
                  open={expanded[row.id] === true}
                  onToggle={() =>
                    setExpanded((prev) => ({ ...prev, [row.id]: !prev[row.id] }))
                  }
                  commentLabel={t("comment")}
                  noCommentLabel={t("noComment")}
                  copyLabel={t("copyText")}
                  onCopy={copyText}
                />
              ))
            : null}
        </div>

        <footer className="hub-sidesheet__footer figma-rcoc-comment-sheet__footer">
          <div className="hub-sidesheet__footer-row figma-rcoc-comment-sheet__footer-row">
            <button
              type="button"
              className="hub-sidesheet__btn-primary figma-rcoc-comment-sheet__close-btn"
              onClick={onClose}
            >
              {t("close")}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

function AllCommentsAccordion({
  row,
  actionLabel,
  roleLabel,
  open,
  onToggle,
  commentLabel,
  noCommentLabel,
  copyLabel,
  onCopy,
}: {
  row: ApprovalTrailRow;
  actionLabel: string;
  roleLabel: string;
  open: boolean;
  onToggle: () => void;
  commentLabel: string;
  noCommentLabel: string;
  copyLabel: string;
  onCopy: (text: string) => void;
}) {
  const commentText = row.comment?.trim() ?? "";

  return (
    <article
      className={cn(
        "figma-rcoc-comment-accordion",
        open && "figma-rcoc-comment-accordion--open"
      )}
    >
      <button
        type="button"
        className="figma-rcoc-comment-accordion__head"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="figma-rcoc-comment-accordion__head-text">
          <span className="figma-rcoc-comment-accordion__name">{row.by}</span>
          <span className="figma-rcoc-comment-accordion__sub">
            {roleLabel} • {formatDateTimeTrail(row.at)}
          </span>
        </span>
        {open ? (
          <ChevronUp className="figma-rcoc-comment-accordion__chevron" aria-hidden strokeWidth={2} />
        ) : (
          <ChevronDown className="figma-rcoc-comment-accordion__chevron" aria-hidden strokeWidth={2} />
        )}
      </button>

      {open ? (
        <div className="figma-rcoc-comment-accordion__panel">
          <span
            className={cn(
              "figma-rcoc-trail-action-chip figma-rcoc-trail-action-chip--sheet",
              actionChipClass(row.actionKey)
            )}
          >
            {actionLabel}
          </span>

          <CommentField
            comment={commentText}
            noCommentLabel={noCommentLabel}
            copyLabel={copyLabel}
            commentLabel={commentLabel}
            onCopy={onCopy}
            variant="accordion"
          />
        </div>
      ) : null}
    </article>
  );
}

function SingleCommentBody({
  row,
  actionLabel,
  roleLabel,
  t,
  onCopy,
}: {
  row: ApprovalTrailRow;
  actionLabel: string;
  roleLabel: string;
  t: ReturnType<typeof useTranslations<"rcocOutcome.commentSheet">>;
  onCopy: (text: string) => void;
}) {
  return (
    <>
      <section className="figma-rcoc-comment-single__summary" aria-label={t("action")}>
        <div className="figma-rcoc-comment-single__field figma-rcoc-comment-single__field--action">
          <span className="figma-rcoc-comment-single__label">{t("action")}</span>
          <span
            className={cn(
              "figma-rcoc-trail-action-chip figma-rcoc-trail-action-chip--sheet",
              actionChipClass(row.actionKey)
            )}
          >
            {actionLabel}
          </span>
        </div>

        <div className="figma-rcoc-comment-single__meta-row">
          <div className="figma-rcoc-comment-single__field">
            <span className="figma-rcoc-comment-single__label">{t("by")}</span>
            <span className="figma-rcoc-comment-single__value">{row.by}</span>
          </div>
          <div className="figma-rcoc-comment-single__field">
            <span className="figma-rcoc-comment-single__label">{t("dateTime")}</span>
            <span className="figma-rcoc-comment-single__value">{formatDateTimeTrail(row.at)}</span>
          </div>
        </div>

        <div className="figma-rcoc-comment-single__field">
          <span className="figma-rcoc-comment-single__label">{t("role")}</span>
          <span className="figma-rcoc-comment-single__value">{roleLabel}</span>
        </div>
      </section>

      <CommentField
        comment={row.comment}
        noCommentLabel={t("noComment")}
        copyLabel={t("copyText")}
        commentLabel={t("comment")}
        onCopy={onCopy}
        variant="single"
      />
    </>
  );
}

function CommentField({
  comment,
  commentLabel,
  copyLabel,
  noCommentLabel,
  onCopy,
  variant = "all",
}: {
  comment?: string;
  commentLabel: string;
  copyLabel: string;
  noCommentLabel: string;
  onCopy: (text: string) => void;
  variant?: "single" | "all" | "accordion";
}) {
  const trimmed = comment?.trim() ?? "";
  const text = trimmed ? trimmed : noCommentLabel;
  const hasCopy = Boolean(trimmed);
  const showCopyLink = hasCopy;

  return (
    <div
      className={cn(
        "figma-rcoc-comment-field",
        variant === "single" && "figma-rcoc-comment-field--single",
        variant === "accordion" && "figma-rcoc-comment-field--accordion"
      )}
    >
      <div className="figma-rcoc-comment-field__head">
        <span className="figma-rcoc-comment-field__label">{commentLabel}</span>
        {showCopyLink ? (
          <button
            type="button"
            className="figma-rcoc-comment-field__copy"
            onClick={() => void onCopy(hasCopy ? trimmed : text)}
            disabled={variant === "all" && !hasCopy}
          >
            {copyLabel}
          </button>
        ) : null}
      </div>
      <p className="figma-rcoc-comment-field__text">{text}</p>
    </div>
  );
}

function actionChipClass(actionKey: string): string {
  switch (actionKey) {
    case "returned":
      return "figma-rcoc-trail-action-chip--returned";
    case "baReassigned":
      return "figma-rcoc-trail-action-chip--reassigned";
    case "baRejected":
    case "apRejected":
      return "figma-rcoc-trail-action-chip--rejected";
    default:
      return "figma-rcoc-trail-action-chip--default";
  }
}