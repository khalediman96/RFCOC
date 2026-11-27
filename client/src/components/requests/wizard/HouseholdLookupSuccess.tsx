"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { formatDirham } from "dirham";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { HouseholdSearchResult } from "@/types/household.types";
import { DirhamAmount } from "@/components/ui/DirhamAmount";
import { ageFromEmiratesId, formatEmiratesId } from "@/lib/formatters";
import { statusChipClassFor } from "@/lib/statusChips";
import { cn } from "@/lib/utils";
import { HubPagination } from "@/components/requests/list/HubPagination";
import { memberRelationshipDisplay, type RelationshipLabels } from "@/lib/memberGender";

const MEMBER_PAGE_SIZE = 10;

export function HouseholdLookupSuccess({
  result,
  variant = "standalone",
}: {
  result: HouseholdSearchResult;
  /** `review` embeds content inside step 3 panel (no duplicate card titles). */
  variant?: "standalone" | "review";
}) {
  const isReview = variant === "review";
  const locale = useLocale();
  const t = useTranslations("wizard.householdResult");
  const tStatus = useTranslations("status");
  const tHold = useTranslations("openCocHoldStatus");
  const [page, setPage] = useState(1);

  const members = result.household.members;
  const relLabels: RelationshipLabels = {
    wife: t("relationshipWife"),
    husband: t("relationshipHusband"),
  };
  const hoh = members.find((m) => m.isHeadOfHousehold) ?? members[0];
  const active = result.eligibility.activeRcocRequests ?? [];
  const activeForWarning = useMemo(
    () => active.filter((r) => r.status !== "IN_PREPARATION"),
    [active]
  );
  const total = members.length;
  const pageItems = useMemo(() => {
    const start = (page - 1) * MEMBER_PAGE_SIZE;
    return members.slice(start, start + MEMBER_PAGE_SIZE);
  }, [members, page]);

  const monthlyFormatted = useMemo(
    () =>
      formatDirham(result.household.monthlySupportAed ?? 0, {
        locale: locale === "ar" ? "ar-AE" : "en-AE",
        decimals: 0,
      }),
    [result.household.monthlySupportAed, locale]
  );

  const benefitDisplay = useMemo(() => {
    const ssp = result.household.sspNumber;
    const raw = result.household.benefitId?.trim();
    if (!raw) return ssp;
    const benefitId = raw.length < 5 ? raw.padStart(5, "0") : raw;
    return `${ssp} / ${benefitId}`;
  }, [result.household.sspNumber, result.household.benefitId]);

  const openCocRequest = useMemo(() => {
    const number = result.household.openCocNumber?.trim();
    if (number) {
      return active.find((r) => r.requestNumber === number) ?? null;
    }
    const prioritized =
      activeForWarning.find((r) => r.status === "WAITING_FOR_OPEN_COC") ??
      activeForWarning[0] ??
      active.find((r) => r.status === "WAITING_FOR_OPEN_COC") ??
      active[0];
    return prioritized ?? null;
  }, [active, activeForWarning, result.household.openCocNumber]);

  const openCocNumber =
    result.household.openCocNumber?.trim() ||
    openCocRequest?.requestNumber ||
    result.eligibility.openRcocRequestNumber?.trim() ||
    null;

  const openCocStatusLabel = useMemo(() => {
    if (result.household.openCocStatus && result.household.openCocStatus !== "NONE") {
      return tHold(result.household.openCocStatus);
    }
    if (
      openCocRequest?.status === "WAITING_FOR_OPEN_COC" ||
      result.household.openCocNumber
    ) {
      return tHold("PENDING_HOME_VISIT");
    }
    if (openCocRequest?.status) {
      return tStatus(openCocRequest.status);
    }
    return t("openCocNotOpen");
  }, [
    openCocRequest?.status,
    result.household.openCocNumber,
    result.household.openCocStatus,
    t,
    tHold,
    tStatus,
  ]);

  const hohName = hoh?.fullName?.trim() ?? "";
  const hohEid = hoh?.emiratesId ? formatEmiratesId(hoh.emiratesId) : "";

  return (
    <div
      className={cn(
        "figma-wizard-household-result",
        isReview && "figma-wizard-household-result--review"
      )}
    >
      {activeForWarning.length > 0 && !isReview ? (
        <div className="figma-wizard-rcoc-warning" role="alert">
          <div className="figma-wizard-rcoc-warning__head">
            <AlertCircle className="figma-wizard-rcoc-warning__icon" aria-hidden strokeWidth={2} />
            <p className="figma-wizard-rcoc-warning__title">{t("activeRequestsWarning")}</p>
          </div>
          <ul className="figma-wizard-rcoc-warning__list">
            {activeForWarning.map((item, index) => (
              <li key={`${item._id}-${item.status}-${index}`}>
                {item._id ? (
                  <Link
                    href={`/${locale}/ba/requests/${item._id}`}
                    className="figma-wizard-rcoc-warning__number"
                  >
                    {item.requestNumber}
                  </Link>
                ) : (
                  <span className="figma-wizard-rcoc-warning__number">{item.requestNumber}</span>
                )}
                <span className={cn("figma-status-chip", statusChipClassFor(item.status))}>
                  {tStatus(item.status)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <section className="figma-wizard-household-details">
        {!isReview ? (
          <header className="figma-wizard-household-details__head">
            <h2 className="figma-wizard-household-details__title">{t("detailsCardTitle")}</h2>
          </header>
        ) : null}
        <div className="figma-wizard-household-summary__grid figma-wizard-household-summary__grid--details">
          <Field label={t("headOfHousehold")}>
            <strong>{hohName}</strong>
            {hohEid && !isReview ? (
              <span className="figma-wizard-household-summary__meta">{hohEid}</span>
            ) : null}
          </Field>
          <Field label={t("sspBenefit")}>
            <strong>{benefitDisplay}</strong>
          </Field>
          <Field label={t("memberCount")}>
            <strong>{t("membersCount", { count: members.length })}</strong>
          </Field>
          <Field label={t("monthlyBenefit")}>
            <DirhamAmount value={monthlyFormatted} as="strong" />
          </Field>
          <Field
            label={t("openCocStatus")}
            className="figma-wizard-household-summary__field--open-coc"
          >
            <span
              className={cn(
                "figma-status-chip",
                "figma-status-chip--grape",
                "figma-wizard-open-coc-chip"
              )}
            >
              {openCocNumber ? (
                openCocRequest?._id ? (
                  <Link
                    href={`/${locale}/ba/requests/${openCocRequest._id}`}
                    className="figma-wizard-open-coc-chip__link"
                  >
                    {openCocNumber}
                  </Link>
                ) : (
                  <span>{openCocNumber}</span>
                )
              ) : null}
              {openCocNumber ? (
                <span className="figma-wizard-open-coc-chip__sep" aria-hidden>
                  {" — "}
                </span>
              ) : null}
              <span>{openCocStatusLabel}</span>
            </span>
          </Field>
        </div>
      </section>

      {isReview ? (
        <div className="figma-wizard-members-section">
          <h3 className="figma-wizard-members-section__title">{t("familyMembersTitle")}</h3>
          <section className="figma-wizard-members-card">
            <MembersTableBlock
              pageItems={pageItems}
              members={members}
              relLabels={relLabels}
              t={t}
            />
            {total > MEMBER_PAGE_SIZE ? (
              <div className="figma-wizard-household-details__pagination">
                <HubPagination
                  page={page}
                  limit={MEMBER_PAGE_SIZE}
                  total={total}
                  onChange={setPage}
                  variant="spread"
                />
              </div>
            ) : null}
          </section>
        </div>
      ) : (
        <section className="figma-wizard-members-card">
          <MembersTableBlock
            pageItems={pageItems}
            members={members}
            relLabels={relLabels}
            t={t}
          />
          {total > MEMBER_PAGE_SIZE ? (
            <div className="figma-wizard-household-details__pagination">
              <HubPagination
                page={page}
                limit={MEMBER_PAGE_SIZE}
                total={total}
                onChange={setPage}
                variant="spread"
              />
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}

function MembersTableBlock({
  pageItems,
  members,
  relLabels,
  t,
}: {
  pageItems: HouseholdSearchResult["household"]["members"];
  members: HouseholdSearchResult["household"]["members"];
  relLabels: RelationshipLabels;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="figma-wizard-members-table-wrap">
      <table className="figma-wizard-members-table">
        <colgroup>
          <col className="figma-wizard-members-table__col-name" />
          <col className="figma-wizard-members-table__col-eid" />
          <col className="figma-wizard-members-table__col-relation" />
          <col className="figma-wizard-members-table__col-age" />
        </colgroup>
        <thead>
          <tr>
            <th>{t("colName")}</th>
            <th>{t("colEid")}</th>
            <th>{t("colRelation")}</th>
            <th>{t("colAge")}</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((m) => {
            const age = m.age ?? ageFromEmiratesId(m.emiratesId);
            return (
              <tr key={m.emiratesId}>
                <td>{m.fullName}</td>
                <td>{formatEmiratesId(m.emiratesId)}</td>
                <td>{memberRelationshipDisplay(m, relLabels, members)}</td>
                <td>{age != null ? String(age) : ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("figma-wizard-household-summary__field", className)}>
      <span className="figma-wizard-household-summary__label">{label}</span>
      <div className="figma-wizard-household-summary__value">{children}</div>
    </div>
  );
}