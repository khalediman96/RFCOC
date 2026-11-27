"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function WizardStepActionBar({
  listHref,
  onSaveDraft,
  onContinue,
  onSubmit,
  onPrevious,
  onCancelRequest,
  continueDisabled,
  submitDisabled,
  showFab,
  variant = "default",
}: {
  listHref: string;
  onSaveDraft: () => void;
  onContinue?: () => void;
  onSubmit?: () => void;
  onPrevious?: () => void;
  onCancelRequest?: () => void;
  continueDisabled?: boolean;
  submitDisabled?: boolean;
  showFab?: boolean;
  /** Step 2 / 3: cancel left, primary actions + FAB right */
  variant?: "default" | "step2" | "step3";
}) {
  const t = useTranslations("wizard.actions");
  const tCommon = useTranslations("common");
  const isSplit = variant === "step2" || variant === "step3";

  const cancelClass = cn(
    "figma-wizard-action-bar__btn",
    isSplit
      ? "figma-wizard-action-bar__btn--cancel-request"
      : "figma-wizard-action-bar__btn--cancel"
  );

  const cancelControl =
    onCancelRequest != null ? (
      <button type="button" className={cancelClass} onClick={onCancelRequest}>
        {isSplit ? t("cancelRequest") : t("cancel")}
      </button>
    ) : (
      <Link href={listHref} className={cancelClass}>
        {isSplit ? t("cancelRequest") : t("cancel")}
      </Link>
    );

  const primaryActions = (
    <>
      {onPrevious ? (
        <button
          type="button"
          className="figma-wizard-action-bar__btn figma-wizard-action-bar__btn--previous"
          onClick={onPrevious}
        >
          {t("previous")}
        </button>
      ) : null}
      <button
        type="button"
        className="figma-wizard-action-bar__btn figma-wizard-action-bar__btn--draft"
        onClick={onSaveDraft}
      >
        {t("saveAsDraft")}
      </button>
      {variant === "step3" ? (
        <button
          type="button"
          className="figma-wizard-action-bar__btn figma-wizard-action-bar__btn--continue"
          disabled={submitDisabled}
          onClick={onSubmit}
        >
          {t("submitRequest")}
        </button>
      ) : (
        <button
          type="button"
          className="figma-wizard-action-bar__btn figma-wizard-action-bar__btn--continue"
          disabled={continueDisabled}
          onClick={onContinue}
        >
          {tCommon("continue")}
        </button>
      )}
      {showFab ? (
        <span className="figma-wizard-action-bar__fab figma-wizard-action-bar__fab--decorative" aria-hidden>
          <Plus className="size-6" strokeWidth={2.25} />
        </span>
      ) : null}
    </>
  );

  return (
    <div className="figma-wizard-action-bar figma-wizard-action-bar--bleed">
      <div
        className={cn(
          "figma-wizard-action-bar__inner dashboard-inner",
          isSplit && "figma-wizard-action-bar__inner--split"
        )}
      >
        {isSplit ? (
          <>
            <div className="figma-wizard-action-bar__start">{cancelControl}</div>
            <div className="figma-wizard-action-bar__group figma-wizard-action-bar__group--end">
              {primaryActions}
            </div>
          </>
        ) : (
          <div className="figma-wizard-action-bar__group">
            {cancelControl}
            {primaryActions}
          </div>
        )}
      </div>
    </div>
  );
}