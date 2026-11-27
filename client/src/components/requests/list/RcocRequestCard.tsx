"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Calendar, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import type { CreatedByPopulated, RcocRequest, RequestType } from "@/types/rcoc.types";
import {
  displayRequestNumber,
  formatDateDMY,
  formatEmiratesId,
} from "@/lib/formatters";
import { rcocListStatusChipClass, rcocListStatusLabelKey } from "@/lib/rcocDisplayStatus";
import { cn } from "@/lib/utils";

interface HouseholdMember {
  fullName: string;
  isHeadOfHousehold: boolean;
  emiratesId: string;
  mobile?: string;
}

interface HouseholdPopulated {
  members?: HouseholdMember[];
}

interface AssignedPopulated {
  name?: string;
}

export function RcocRequestCard({
  item,
  variant = "default",
  assigneeLabel,
  detailHref,
}: {
  item: RcocRequest;
  variant?: "default" | "caseManager";
  assigneeLabel?: string;
  /** Override default BA detail route (e.g. Applications queue). */
  detailHref?: string;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();
  const tTypes = useTranslations("requestTypes");
  const tList = useTranslations("ba.list");

  const household =
    item.householdId && typeof item.householdId === "object"
      ? (item.householdId as HouseholdPopulated)
      : null;
  const hoh = household?.members?.find((m) => m.isHeadOfHousehold) ?? household?.members?.[0];
  const assigned =
    item.assignedBaSectionHeadId && typeof item.assignedBaSectionHeadId === "object"
      ? (item.assignedBaSectionHeadId as AssignedPopulated)
      : null;
  const createdBy =
    item.createdByUserId && typeof item.createdByUserId === "object"
      ? (item.createdByUserId as CreatedByPopulated)
      : null;
  const fallbackAssignedName =
    createdBy?.directSectionHeadId && typeof createdBy.directSectionHeadId === "object"
      ? createdBy.directSectionHeadId.name
      : undefined;
  const assignedName = assigned?.name ?? fallbackAssignedName;

  const typeLabel = item.requestType ? tTypes(item.requestType as RequestType) : "—";
  const justificationLine =
    item.justification?.trim().split("\n")[0]?.trim() ?? "";
  const reasonMetaFull =
    justificationLine ||
    (item.hohReplacement?.reason as string | undefined) ||
    undefined;
  const reasonMeta =
    reasonMetaFull && justificationLine
      ? truncateWords(justificationLine, 3)
      : reasonMetaFull;
  const reasonMetaTitle =
    justificationLine && reasonMeta !== justificationLine ? justificationLine : undefined;

  const createdDate = formatDateDMY(item.createdAt);
  const requestId = displayRequestNumber(item);
  const hohEid =
    hoh?.emiratesId ??
    item.familyMemberEids?.[0] ??
    item.beneficiaries?.[0]?.memberEmiratesId;
  const hohEidFormatted = hohEid ? formatEmiratesId(hohEid) : undefined;

  const isCm = variant === "caseManager";
  const Chevron = locale === "ar" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      className={cn("figma-app-card", isCm && "figma-app-card--cm")}
      onClick={() => {
        if (detailHref) {
          router.push(detailHref);
          return;
        }
        const href =
          item.status === "IN_PREPARATION"
            ? `/${locale}/ba/requests/new?draftId=${item._id}`
            : `/${locale}/ba/requests/${item._id}`;
        router.push(href);
      }}
    >
      <div className="figma-app-card__inner">
        <div className="figma-app-card__avatar-col">
          {isCm ? (
            <div className="figma-app-card__doc-icon" aria-hidden>
              <FileText className="size-6" strokeWidth={1.75} />
            </div>
          ) : (
            <div className="figma-app-card__avatar">
              <FileText className="size-6 text-brown" aria-hidden />
            </div>
          )}
        </div>

        <div
          className={cn(
            "figma-app-card__fields",
            isCm && "figma-app-card__fields--cm"
          )}
        >
          <Field label={tList("requestId")} value={requestId} meta={item.sspNumber} />
          <Field
            label={tList("headOfHousehold")}
            value={hoh?.fullName ?? item.beneficiaries?.[0]?.memberName ?? "—"}
            meta={hohEidFormatted}
            extraMeta={isCm ? hoh?.mobile : undefined}
          />
          <Field
            label={tList("typeAndReason")}
            value={typeLabel}
            meta={reasonMeta}
            metaTitle={reasonMetaTitle}
            multiline
          />
          <div className="figma-app-card__created">
            <div className="figma-app-card__calendar-well" aria-hidden>
              <Calendar className="size-6" strokeWidth={1.75} />
            </div>
            <div className="figma-app-card__created-body">
              <Field label={tList("createdOn")} value={createdDate} compact />
              <span
                className={cn(
                  "figma-status-chip w-fit",
                  isCm && "figma-status-chip--cm",
                  rcocListStatusChipClass(item)
                )}
              >
                {t(rcocListStatusLabelKey(item))}
              </span>
            </div>
          </div>
          <Field
            label={assigneeLabel ?? tList("assignedBaSh")}
            value={assignedName ?? tList("unassigned")}
          />
        </div>

        <Chevron className="figma-app-card__chevron size-6" aria-hidden />
      </div>
    </button>
  );
}

function truncateWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(" ")}…`;
}

function Field({
  label,
  value,
  meta,
  metaTitle,
  extraMeta,
  compact,
  multiline,
}: {
  label: string;
  value: string;
  meta?: string;
  metaTitle?: string;
  extraMeta?: string;
  compact?: boolean;
  multiline?: boolean;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col text-start", compact ? "gap-0.5" : "gap-1")}>
      <span className="figma-field__label">{label}</span>
      <span
        className={cn(
          "figma-field__value",
          multiline && "line-clamp-2 text-[15px] leading-snug"
        )}
      >
        {value}
      </span>
      {meta ? (
        <span className="figma-field__meta figma-field__meta--truncate" title={metaTitle}>
          {meta}
        </span>
      ) : null}
      {extraMeta && <span className="figma-field__meta">{extraMeta}</span>}
    </div>
  );
}