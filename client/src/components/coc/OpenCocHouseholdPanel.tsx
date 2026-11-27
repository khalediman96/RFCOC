"use client";

import { useTranslations } from "next-intl";
import { formatEmiratesId } from "@/lib/formatters";
import type { OpenCocDetail } from "@/types/coc.types";

export function OpenCocHouseholdPanel({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail");
  const members = detail.household.members ?? [];

  return (
    <section className="figma-open-coc-household" aria-labelledby="open-coc-household-title">
      <header className="figma-open-coc-household__head">
        <h2 id="open-coc-household-title" className="figma-open-coc-household__title">
          {t("householdTitle")}
        </h2>
        <p className="figma-open-coc-household__subtitle">{t("householdSubtitle")}</p>
      </header>

      <div className="figma-open-coc-household__table" role="table">
        <div className="figma-open-coc-household__thead" role="row">
          <span role="columnheader">{t("colMember")}</span>
          <span role="columnheader">{t("colEid")}</span>
          <span role="columnheader">{t("colRelationship")}</span>
          <span role="columnheader">{t("colRole")}</span>
        </div>
        {members.map((m) => (
          <div key={m.emiratesId} className="figma-open-coc-household__trow" role="row">
            <span role="cell">{m.fullName}</span>
            <span role="cell">{formatEmiratesId(m.emiratesId)}</span>
            <span role="cell">{m.relationship}</span>
            <span role="cell">
              {m.isHeadOfHousehold ? t("headOfHousehold") : t("member")}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}