"use client";

import { useMemo, useState } from "react";
import { FolderOpen, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { OpenCocIcon } from "@/components/coc/OpenCocIcon";
import { formatEmiratesId } from "@/lib/formatters";
import { OPEN_COC_ICONS } from "@/lib/openCocIcons";
import type { OpenCocDetail } from "@/types/coc.types";

const NAV_IDS = [
  "summary",
  "members",
  "address",
  "income",
  "wealth",
  "eligibility",
  "documents",
  "enforcement",
] as const;

type NavId = (typeof NAV_IDS)[number];

const DEMO_DOCS = [
  { id: "1", titleKey: "docWaterBill", tone: "pink" as const },
  { id: "2", titleKey: "docSalary", tone: "blue" as const },
  { id: "3", titleKey: "docFamilyConsent", tone: "cyan" as const },
  { id: "4", titleKey: "docProofHoh", tone: "pink" as const },
  { id: "5", titleKey: "docWealthDeclaration", tone: "blue" as const },
  { id: "6", titleKey: "docBankStatement", tone: "violet" as const },
];

export function OpenCocDocumentsShell({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail.review");
  const [active, setActive] = useState<NavId>("documents");

  const navLabels = useMemo(
    () =>
      ({
        summary: t("navSummary"),
        members: t("navMembers"),
        address: t("navAddress"),
        income: t("navIncome"),
        wealth: t("navWealth"),
        eligibility: t("navEligibility"),
        documents: t("navDocuments"),
        enforcement: t("navEnforcement"),
      }) satisfies Record<NavId, string>,
    [t]
  );

  return (
    <section className="figma-open-coc-docs-shell" aria-label={t("sectionNav")}>
      <aside className="figma-open-coc-docs-shell__aside">
        <nav className="figma-open-coc-docs-shell__nav" aria-label={t("sectionNav")}>
          {NAV_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={active === id ? "is-active" : undefined}
              onClick={() => setActive(id)}
            >
              {navLabels[id]}
            </button>
          ))}
        </nav>
        <div className="figma-open-coc-docs-shell__quick">
          <b>{t("quickLinks")}</b>
          <button type="button">{t("quickLinksEventLogs")}</button>
          <button type="button">{t("quickLinksPreviousBenefits")}</button>
        </div>
      </aside>

      <div className="figma-open-coc-docs-shell__content">
        {active === "documents" ? (
          <>
            <header className="figma-open-coc-docs-shell__header">
              <h2>
                <FolderOpen className="size-10" strokeWidth={1.5} aria-hidden />
                <span>{t("documentsTitle")}</span>
              </h2>
              <button type="button" className="figma-open-coc-pill">
                {t("uploadDocument")}
              </button>
            </header>

            <div className="figma-open-coc-docs-person">
              <div className="figma-open-coc-docs-person__head">
                <span className="figma-open-coc-docs-person__avatar" aria-hidden>
                  {detail.applicantName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <strong>{detail.applicantName}</strong>
              </div>

              <div className="figma-open-coc-docs-grid">
                {DEMO_DOCS.map((doc) => (
                  <article
                    key={doc.id}
                    className="figma-open-coc-doc-card"
                    data-tone={doc.tone}
                  >
                    <div className="figma-open-coc-doc-card__main">
                      <span className="figma-open-coc-doc-card__icon" aria-hidden>
                        <OpenCocIcon src={OPEN_COC_ICONS.pdf} size={22} />
                      </span>
                      <div>
                        <p>{t(doc.titleKey)}</p>
                        <span className="figma-open-coc-doc-card__badge">
                          {t("latestVersion")}
                        </span>
                      </div>
                    </div>
                    <div className="figma-open-coc-doc-card__actions">
                      <button type="button" aria-label={t("viewDoc")}>
                        <OpenCocIcon src={OPEN_COC_ICONS.eye} size={32} />
                      </button>
                      <button type="button" aria-label={t("downloadDoc")}>
                        <OpenCocIcon src={OPEN_COC_ICONS.download} size={32} />
                      </button>
                      <button type="button" aria-label={t("refreshDoc")}>
                        <OpenCocIcon src={OPEN_COC_ICONS.history} size={32} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </>
        ) : active === "members" ? (
          <MembersPanel detail={detail} />
        ) : (
          <div className="figma-open-coc-docs-placeholder">
            <h2>{navLabels[active]}</h2>
            <p>{t("sectionPlaceholder")}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function MembersPanel({ detail }: { detail: OpenCocDetail }) {
  const t = useTranslations("openCocDetail");
  const members = detail.household.members ?? [];

  return (
    <div className="figma-open-coc-household figma-open-coc-household--embedded">
      <header className="figma-open-coc-household__head">
        <h2 className="figma-open-coc-household__title">{t("householdTitle")}</h2>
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
    </div>
  );
}
