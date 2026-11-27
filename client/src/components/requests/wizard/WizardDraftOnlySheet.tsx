"use client";

import { AlertTriangle, Lightbulb, X } from "lucide-react";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

export function WizardDraftOnlySheet({
  open,
  onClose,
  onConfirmDraft,
  confirming,
}: {
  open: boolean;
  onClose: () => void;
  onConfirmDraft: () => void;
  confirming?: boolean;
}) {
  const t = useTranslations("wizard.draftOnlySheet");
  const tCommon = useTranslations("common");

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="hub-sidesheet figma-wizard-cancel-sheet figma-wizard-draft-only-sheet"
      role="dialog"
      aria-modal
      aria-labelledby="wizard-draft-only-title"
    >
      <button type="button" className="hub-sidesheet__backdrop" aria-label={t("close")} onClick={onClose} />
      <aside className="hub-sidesheet__panel figma-wizard-cancel-sheet__panel figma-wizard-draft-only-sheet__panel">
        <header className="figma-wizard-cancel-sheet__header">
          <button type="button" className="hub-sidesheet__close" onClick={onClose} aria-label={t("close")}>
            <X className="size-6" aria-hidden strokeWidth={2} />
          </button>
        </header>

        <div className="figma-wizard-draft-only-sheet__body">
          <aside className="figma-wizard-draft-only-sheet__note" role="note">
            <Lightbulb className="figma-wizard-draft-only-sheet__note-icon" aria-hidden strokeWidth={1.75} />
            <div className="figma-wizard-draft-only-sheet__note-text">
              <p className="figma-wizard-draft-only-sheet__note-title">{t("noteTitle")}</p>
              <p className="figma-wizard-draft-only-sheet__note-body">{tCommon("noSectionHeadBanner")}</p>
            </div>
          </aside>

          <div className="figma-wizard-cancel-sheet__notice figma-wizard-draft-only-sheet__notice">
            <div className="figma-wizard-submit-sheet__icon-well" aria-hidden>
              <AlertTriangle className="figma-wizard-submit-sheet__icon" strokeWidth={1.75} />
            </div>
            <h2 id="wizard-draft-only-title" className="figma-wizard-cancel-sheet__title">
              {t("title")}
            </h2>
            <div className="figma-wizard-submit-sheet__lead">
              <p>{t("lead1")}</p>
              <p>{t("lead2")}</p>
            </div>
          </div>
        </div>

        <footer className="figma-wizard-cancel-sheet__footer">
          <div className="figma-wizard-cancel-sheet__footer-row">
            <button
              type="button"
              className="figma-wizard-cancel-sheet__btn-text"
              onClick={onClose}
              disabled={confirming}
            >
              {t("backToReview")}
            </button>
            <button
              type="button"
              className="figma-wizard-cancel-sheet__btn-primary"
              onClick={onConfirmDraft}
              disabled={confirming}
            >
              {t("saveAsDraft")}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}