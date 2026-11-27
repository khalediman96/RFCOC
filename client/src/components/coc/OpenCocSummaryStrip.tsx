"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { DirhamAmount } from "@/components/ui/DirhamAmount";
import { OpenCocIcon } from "@/components/coc/OpenCocIcon";
import { formatWizardMoneyFromNumber } from "@/lib/formatters";
import { memberAvatarSrc } from "@/lib/memberGender";
import { OPEN_COC_ICONS } from "@/lib/openCocIcons";
import type { OpenCocDetail } from "@/types/coc.types";

function SummaryItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="figma-open-coc-summary__item">
      <span className="figma-open-coc-summary__icon" aria-hidden>
        {icon}
      </span>
      <span className="figma-open-coc-summary__text">
        <span className="figma-open-coc-summary__label">{label}</span>
        <strong className="figma-open-coc-summary__value">{value}</strong>
      </span>
    </div>
  );
}

function formatAedAmount(amount: number, locale: string): string {
  const formatted = new Intl.NumberFormat(locale === "ar" ? "ar-AE" : "en-AE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `AED ${formatted}`;
}

export function OpenCocSummaryStrip({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail");
  const locale = useLocale();
  const support =
    detail.monthlySupportAed != null
      ? formatWizardMoneyFromNumber(detail.monthlySupportAed, locale)
      : "—";

  const notEligibleAmount = detail.notEligibleAmountAed ?? 20000;
  const notEligible = formatAedAmount(notEligibleAmount, locale);

  const members = detail.household.members ?? [];
  const applicant =
    members.find((m) => m.isHeadOfHousehold) ?? members[0];
  const applicantSrc = memberAvatarSrc(applicant, { allMembers: members });

  return (
    <section className="figma-open-coc-summary" aria-label={t("summaryAria")}>
      <SummaryItem
        icon={<OpenCocIcon src={applicantSrc} size={28} />}
        label={t("applicantName")}
        value={detail.applicantName}
      />
      <SummaryItem
        icon={<OpenCocIcon src={OPEN_COC_ICONS.document} size={24} />}
        label={t("applicationNumber")}
        value={detail.sspNumber}
      />
      <SummaryItem
        icon={<OpenCocIcon src={OPEN_COC_ICONS.totalMembers} size={24} />}
        label={t("totalMembers")}
        value={String(detail.memberCount)}
      />
      <SummaryItem
        icon={<OpenCocIcon src={OPEN_COC_ICONS.notEligible} size={24} />}
        label={t("notEligible")}
        value={notEligible}
      />
      <SummaryItem
        icon={<OpenCocIcon src={OPEN_COC_ICONS.moneyBag} size={24} />}
        label={t("supportAmount")}
        value={support === "—" ? "—" : <DirhamAmount value={support} />}
      />
    </section>
  );
}
