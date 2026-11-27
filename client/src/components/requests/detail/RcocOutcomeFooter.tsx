"use client";

import Link from "next/link";
import { Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function RcocOutcomeFooter({
  listHref,
  variant = "default",
  editResubmitHref,
  confirmDecision,
}: {
  listHref: string;
  variant?: "default" | "returned";
  editResubmitHref?: string;
  confirmDecision?: {
    label: string;
    disabled: boolean;
    loading?: boolean;
    onClick: () => void;
  };
}) {
  const t = useTranslations("rcocOutcome");

  const isReturned = variant === "returned" && editResubmitHref;

  return (
    <div className="figma-rcoc-outcome-footer figma-hub__sticky-create figma-hub__sticky-create--bleed">
      <div
        className={cn(
          "figma-hub__sticky-create-inner dashboard-inner",
          isReturned && "figma-rcoc-outcome-footer__inner--returned"
        )}
      >
        {isReturned ? (
          <Link href={editResubmitHref} className="figma-hub__sticky-create-btn">
            {t("editAndResubmit")}
          </Link>
        ) : confirmDecision ? (
          <button
            type="button"
            className="figma-hub__sticky-create-btn"
            disabled={confirmDecision.disabled || confirmDecision.loading}
            onClick={() => void confirmDecision.onClick()}
          >
            {confirmDecision.label}
          </button>
        ) : (
          <Link href={listHref} className="figma-hub__sticky-create-btn">
            {t("backToList")}
          </Link>
        )}
        {isReturned ? (
          <Link
            href={listHref}
            className="figma-hub__sticky-create-fab"
            aria-label={t("backToList")}
          >
            <Ellipsis className="size-6" strokeWidth={2.25} />
          </Link>
        ) : null}
      </div>
    </div>
  );
}