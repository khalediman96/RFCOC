"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";
import { useTranslations } from "next-intl";

export function WizardRemoveChangeSheet({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("wizard.removeChangeSheet");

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
      className="hub-sidesheet figma-wizard-cancel-sheet figma-wizard-submit-sheet"
      role="dialog"
      aria-modal
      aria-labelledby="wizard-remove-change-title"
    >
      <button type="button" className="hub-sidesheet__backdrop" aria-label={t("close")} onClick={onClose} />
      <aside className="hub-sidesheet__panel figma-wizard-cancel-sheet__panel">
        <header className="figma-wizard-cancel-sheet__header">
          <button type="button" className="hub-sidesheet__close" onClick={onClose} aria-label={t("close")}>
            <X className="size-6" aria-hidden strokeWidth={2} />
          </button>
        </header>

        <div className="figma-wizard-cancel-sheet__body">
          <div className="figma-wizard-cancel-sheet__notice">
            <div className="figma-wizard-submit-sheet__icon-well" aria-hidden>
              <AlertTriangle className="figma-wizard-submit-sheet__icon" strokeWidth={1.75} />
            </div>
            <h2 id="wizard-remove-change-title" className="figma-wizard-cancel-sheet__title">
              {t("title")}
            </h2>
            <p className="figma-wizard-cancel-sheet__lead">{t("lead")}</p>
          </div>
        </div>

        <footer className="figma-wizard-cancel-sheet__footer">
          <div className="figma-wizard-cancel-sheet__footer-row">
            <button type="button" className="figma-wizard-cancel-sheet__btn-text" onClick={onClose}>
              {t("close")}
            </button>
            <button type="button" className="figma-wizard-cancel-sheet__btn-primary" onClick={onConfirm}>
              {t("confirm")}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}