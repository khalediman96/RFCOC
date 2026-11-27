"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { HouseholdSearchResult } from "@/types/household.types";
import type { OpenCocHoldStatus } from "@/types/household.types";

export function OpenCocHoldView({
  result,
  listHref,
}: {
  result: HouseholdSearchResult;
  listHref: string;
}) {
  const t = useTranslations("wizard.openCocHold");
  const tHold = useTranslations("openCocHoldStatus");
  const hold = result.eligibility.openCocHold as OpenCocHoldStatus;
  const hoh = result.household.members.find((m) => m.isHeadOfHousehold);

  return (
    <section className="figma-wizard-open-coc" aria-labelledby="open-coc-title">
      <div className="figma-wizard-open-coc__icon" aria-hidden>
        <AlertTriangle className="size-8" strokeWidth={1.75} />
      </div>
      <h2 id="open-coc-title" className="figma-wizard-open-coc__title">
        {t("title")}
      </h2>
      <p className="figma-wizard-open-coc__lead">{t("lead")}</p>

      <dl className="figma-wizard-open-coc__meta">
        <div className="figma-wizard-open-coc__row">
          <dt>{t("ssp")}</dt>
          <dd>{result.household.sspNumber}</dd>
        </div>
        {hoh ? (
          <div className="figma-wizard-open-coc__row">
            <dt>{t("hoh")}</dt>
            <dd>{hoh.fullName}</dd>
          </div>
        ) : null}
        <div className="figma-wizard-open-coc__row">
          <dt>{t("cocNumber")}</dt>
          <dd>{result.household.openCocNumber ?? "—"}</dd>
        </div>
        <div className="figma-wizard-open-coc__row">
          <dt>{t("holdReason")}</dt>
          <dd>{tHold(hold)}</dd>
        </div>
      </dl>

      <p className="figma-wizard-open-coc__note">{t("note")}</p>

      <Link href={listHref} className="figma-wizard-open-coc__back">
        {t("backToList")}
      </Link>
    </section>
  );
}