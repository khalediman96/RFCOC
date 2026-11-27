"use client";

import Image from "next/image";
import { ChevronDown, ChevronRight, Paperclip } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { HouseholdSearchResult } from "@/types/household.types";
import type { Step2FormState, WizardAttachment, WizardChangeBlock } from "@/types/wizardChange.types";
import { formatUploadSize, isWizardUploadImage } from "@/lib/wizardUpload";
import {
  formatDateShort,
  formatWizardMoneyDisplay,
  formatWizardMoneyFromNumber,
  truncateDisplayText,
} from "@/lib/formatters";
import { DirhamAmount } from "@/components/ui/DirhamAmount";
import { useLocale } from "next-intl";
import { normalizeEid } from "@/lib/wizardChangeValidation";
import { memberRelationshipDisplay, type RelationshipLabels } from "@/lib/memberGender";
import { getWizardChangeCollapsedSummary } from "@/lib/wizardChangeSummary";
import { WizardHohInfoCard } from "@/components/requests/wizard/WizardHohInfoCard";
import { HouseholdLookupSuccess } from "@/components/requests/wizard/HouseholdLookupSuccess";
import { StatusBanner } from "@/components/layout/StatusBanner";
import { cn } from "@/lib/utils";
import {
  EMPOWERMENT_HOUSING_TYPES,
  EMPOWERMENT_JOB_TYPES,
  EMPOWERMENT_SECTORS,
  empowermentOptionLabelMap,
} from "@/lib/empowermentOptions";

export function WizardStep3Review({
  household,
  step2Form,
  error,
}: {
  household: HouseholdSearchResult;
  step2Form: Step2FormState;
  error: string | null;
}) {
  const t = useTranslations("wizard");
  const tReview = useTranslations("wizard.step3Review");
  const tStep2 = useTranslations("wizard.step2Change");
  const tTypes = useTranslations("requestTypes");
  const tReasons = useTranslations("wizard.hohChangeReasons");

  const [householdOpen, setHouseholdOpen] = useState(true);
  const [requestedOpen, setRequestedOpen] = useState(true);
  const [changeOpen, setChangeOpen] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    step2Form.changes.forEach((c, i) => {
      initial[c.id] = i === 0;
    });
    return initial;
  });

  const allMembers = household.household.members;
  const relLabels = useMemo<RelationshipLabels>(
    () => ({
      wife: tStep2("relationshipWife"),
      husband: tStep2("relationshipHusband"),
    }),
    [tStep2]
  );

  const currentHoh =
    allMembers.find((m) => m.isHeadOfHousehold) ?? allMembers[0];

  const primaryType = step2Form.changes[0]?.requestType;
  const primaryTypeLabel = primaryType
    ? tTypes(primaryType as "REPLACE_HOH")
    : tStep2("emptyValue");

  return (
    <div className="figma-wizard-step3-stack">
      <WizardReviewPanel
        title={t("step1")}
        open={householdOpen}
        onToggle={() => setHouseholdOpen((v) => !v)}
      >
        <HouseholdLookupSuccess result={household} variant="review" />
      </WizardReviewPanel>

      <WizardReviewPanel
        title={tReview("requestedChangeTitle")}
        open={requestedOpen}
        onToggle={() => setRequestedOpen((v) => !v)}
      >
        <dl className="figma-wizard-review-kv-grid">
          <ReviewKv
            label={tReview("requestType")}
            value={primaryType ? truncateDisplayText(primaryTypeLabel) : primaryTypeLabel}
            valueTitle={primaryType ? primaryTypeLabel : undefined}
          />
          <ReviewKv label={tReview("source")} value={tReview("sourceManual")} />
          <ReviewKv
            label={tReview("numberOfChanges")}
            value={String(step2Form.changes.length)}
          />
        </dl>

        <div className="figma-wizard-review-divider" aria-hidden />

        <div className="figma-wizard-step3-changes">
          {step2Form.changes.map((change, index) => {
            const open = changeOpen[change.id] === true;

            return (
              <section
                key={change.id}
                className="figma-wizard-step3-change-accordion figma-wizard-change-collapsed--review"
              >
                <button
                  type="button"
                  className="figma-wizard-step3-change-accordion__trigger"
                  aria-expanded={open}
                  onClick={() =>
                    setChangeOpen((prev) => ({
                      ...prev,
                      [change.id]: !open,
                    }))
                  }
                >
                  <WizardStep3ChangeSummaryRow
                    index={index + 1}
                    change={change}
                    household={household}
                    relLabels={relLabels}
                  />
                  {open ? (
                    <ChevronDown className="figma-wizard-step3-collapsed-chevron" aria-hidden strokeWidth={2} />
                  ) : (
                    <ChevronRight className="figma-wizard-step3-collapsed-chevron" aria-hidden strokeWidth={2} />
                  )}
                </button>

                {open ? (
                  <div className="figma-wizard-step3-change-accordion__body">
                    {change.requestType === "ADDITIONAL_INCOME" ||
                    change.requestType === "INCORRECT_DETAILS" ||
                    change.requestType === "OTHER" ? (
                      <AdditionalIncomeReviewBody
                        change={change}
                        allMembers={allMembers}
                        relLabels={relLabels}
                      />
                    ) : change.requestType === "EMPOWERED" ? (
                      <EmpoweredReviewBody change={change} allMembers={allMembers} relLabels={relLabels} />
                    ) : change.requestType === "REPLACE_HOH" ? (
                      <>
                        <dl className="figma-wizard-review-kv-grid figma-wizard-review-kv-grid--pair">
                          <ReviewKv
                            label={tStep2("hohReasonLabel")}
                            value={
                              change.hohReason
                                ? tReasons(change.hohReason)
                                : tStep2("emptyValue")
                            }
                          />
                          <ReviewKv
                            label={tStep2("notesLabel")}
                            value={change.changeNotes.trim() || tStep2("emptyValue")}
                          />
                        </dl>

                        <HohCompareBlock
                          currentHoh={currentHoh}
                          change={change}
                          allMembers={allMembers}
                          relLabels={relLabels}
                        />

                        <div className="figma-wizard-review-block">
                          <span className="figma-wizard-review-block__label">
                            {tStep2("justificationLabel")}
                          </span>
                          <div className="figma-wizard-review-readonly-area figma-wizard-review-readonly-area--info">
                            {change.changeJustification.trim() || tStep2("emptyValue")}
                          </div>
                        </div>

                        {change.attachments.length > 0 ? (
                          <div className="figma-wizard-review-block">
                            <span className="figma-wizard-review-block__label">
                              {tStep2("attachmentsLabel")}
                            </span>
                            <ul className="figma-wizard-uploaded-list figma-wizard-uploaded-list--review">
                              {change.attachments.map((file) => (
                                <ReviewAttachment key={file.id} file={file} />
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <p className="figma-wizard-changes-card__generic">
                        {tTypes(change.requestType as "REPLACE_HOH")}
                      </p>
                    )}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </WizardReviewPanel>

      {error ? <StatusBanner tone="danger">{error}</StatusBanner> : null}
    </div>
  );
}

function EmpoweredReviewBody({
  change,
  allMembers,
  relLabels,
}: {
  change: WizardChangeBlock;
  allMembers: HouseholdSearchResult["household"]["members"];
  relLabels: RelationshipLabels;
}) {
  const locale = useLocale();
  const tStep2 = useTranslations("wizard.step2Change");
  const tOpt = useTranslations("wizard.empowermentOptions");
  const beneficiary = allMembers.find(
    (m) => normalizeEid(m.emiratesId) === normalizeEid(change.beneficiaryEmiratesId)
  );
  const beneficiaryLabel = beneficiary
    ? `${beneficiary.fullName} - ${memberRelationshipDisplay(beneficiary, relLabels, allMembers)}`
    : tStep2("emptyValue");

  const labelOrEmpty = (value: string, map?: Record<string, string>) => {
    const v = value.trim();
    if (!v) return tStep2("emptyValue");
    return map?.[v] ?? v;
  };

  const hasEmpowermentDetails =
    change.empowermentEmployer.trim() ||
    change.empowermentSector ||
    change.empowermentJobType ||
    change.empowermentJobTitle.trim() ||
    change.empowermentMonthlySalary.trim() ||
    change.empowermentWorkDate ||
    change.empowermentHousingType;

  return (
    <>
      <dl className="figma-wizard-review-kv-grid figma-wizard-review-kv-grid--pair">
        <ReviewKv label={tStep2("beneficiaryLabel")} value={beneficiaryLabel} />
        <ReviewKv
          label={tStep2("notesLabel")}
          value={change.changeNotes.trim() || tStep2("emptyValue")}
        />
      </dl>

      {hasEmpowermentDetails ? (
        <section className="figma-wizard-review-empowerment-panel">
          <span className="figma-wizard-empowerment-panel__title">
            {tStep2("empowermentDetailsTitle")}
          </span>
          <dl className="figma-wizard-review-kv-grid figma-wizard-review-kv-grid--single">
            <ReviewKv
              label={tStep2("empowermentEmployerLabel")}
              value={labelOrEmpty(change.empowermentEmployer)}
            />
          </dl>
          <dl className="figma-wizard-review-kv-grid">
            <ReviewKv
              label={tStep2("empowermentSectorLabel")}
              value={labelOrEmpty(
                change.empowermentSector,
                empowermentOptionLabelMap(EMPOWERMENT_SECTORS, (k) => tOpt(k), "sector")
              )}
            />
            <ReviewKv
              label={tStep2("empowermentJobTypeLabel")}
              value={labelOrEmpty(
                change.empowermentJobType,
                empowermentOptionLabelMap(EMPOWERMENT_JOB_TYPES, (k) => tOpt(k), "jobType")
              )}
            />
            <ReviewKv
              label={tStep2("empowermentJobTitleLabel")}
              value={labelOrEmpty(change.empowermentJobTitle)}
            />
          </dl>
          <dl className="figma-wizard-review-kv-grid">
            <ReviewMoneyKv
              label={tStep2("empowermentSalaryLabel")}
              raw={change.empowermentMonthlySalary}
              locale={locale}
              emptyLabel={tStep2("emptyValue")}
            />
            <ReviewKv
              label={tStep2("empowermentWorkDateLabel")}
              value={
                change.empowermentWorkDate
                  ? formatDateShort(change.empowermentWorkDate, locale)
                  : tStep2("emptyValue")
              }
            />
            <ReviewKv
              label={tStep2("empowermentHousingLabel")}
              value={labelOrEmpty(
                change.empowermentHousingType,
                empowermentOptionLabelMap(
                  EMPOWERMENT_HOUSING_TYPES,
                  (k) => tOpt(k),
                  "housing"
                )
              )}
            />
          </dl>
        </section>
      ) : null}

      <div className="figma-wizard-review-block">
        <span className="figma-wizard-review-block__label">{tStep2("incomeJustificationLabel")}</span>
        <div className="figma-wizard-review-readonly-area figma-wizard-review-readonly-area--info">
          {change.changeJustification.trim() || tStep2("emptyValue")}
        </div>
      </div>

      {change.attachments.length > 0 ? (
        <div className="figma-wizard-review-block">
          <span className="figma-wizard-review-block__label">{tStep2("attachmentsLabel")}</span>
          <ul className="figma-wizard-uploaded-list figma-wizard-uploaded-list--review">
            {change.attachments.map((file) => (
              <ReviewAttachment key={file.id} file={file} />
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

function AdditionalIncomeReviewBody({
  change,
  allMembers,
  relLabels,
}: {
  change: WizardChangeBlock;
  allMembers: HouseholdSearchResult["household"]["members"];
  relLabels: RelationshipLabels;
}) {
  const tStep2 = useTranslations("wizard.step2Change");
  const beneficiary = allMembers.find(
    (m) => normalizeEid(m.emiratesId) === normalizeEid(change.beneficiaryEmiratesId)
  );
  const beneficiaryLabel = beneficiary
  ? `${beneficiary.fullName} - ${memberRelationshipDisplay(beneficiary, relLabels, allMembers)}`
    : tStep2("emptyValue");

  return (
    <>
      <dl className="figma-wizard-review-kv-grid figma-wizard-review-kv-grid--pair">
        <ReviewKv label={tStep2("beneficiaryLabel")} value={beneficiaryLabel} />
        <ReviewKv
          label={tStep2("notesLabel")}
          value={change.changeNotes.trim() || tStep2("emptyValue")}
        />
      </dl>

      <div className="figma-wizard-review-block">
        <span className="figma-wizard-review-block__label">{tStep2("incomeJustificationLabel")}</span>
        <div className="figma-wizard-review-readonly-area figma-wizard-review-readonly-area--info">
          {change.changeJustification.trim() || tStep2("emptyValue")}
        </div>
      </div>

      {change.attachments.length > 0 ? (
        <div className="figma-wizard-review-block">
          <span className="figma-wizard-review-block__label">{tStep2("attachmentsLabel")}</span>
          <ul className="figma-wizard-uploaded-list figma-wizard-uploaded-list--review">
            {change.attachments.map((file) => (
              <ReviewAttachment key={file.id} file={file} />
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}

function HohCompareBlock({
  currentHoh,
  change,
  allMembers,
  relLabels,
}: {
  currentHoh?: (typeof allMembers)[number];
  change: WizardChangeBlock;
  allMembers: HouseholdSearchResult["household"]["members"];
  relLabels: RelationshipLabels;
}) {
  const tStep2 = useTranslations("wizard.step2Change");
  const selectedNew = useMemo(() => {
    const id = normalizeEid(change.newHoHEmiratesId);
    if (!id) return undefined;
    return allMembers.find((m) => normalizeEid(m.emiratesId) === id);
  }, [change.newHoHEmiratesId, allMembers]);

  return (
    <div className="figma-wizard-hoh-compare">
      <WizardHohInfoCard
        title={tStep2("currentHohTitle")}
        member={currentHoh}
        mode="current"
        allMembers={allMembers}
        relLabels={relLabels}
      />
      <div className="figma-wizard-hoh-swap" aria-hidden>
        <Image
          src="/switch.svg"
          alt=""
          width={48}
          height={48}
          unoptimized
          className="figma-wizard-hoh-swap__icon"
        />
      </div>
      <WizardHohInfoCard
        title={tStep2("newHohTitle")}
        member={selectedNew}
        mode="new"
        allMembers={allMembers}
        relLabels={relLabels}
      />
    </div>
  );
}

function WizardReviewPanel({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "figma-wizard-step-card figma-wizard-review-panel",
        !open && "figma-wizard-review-panel--collapsed"
      )}
    >
      <header className="figma-wizard-review-panel__head">
        <span className="figma-wizard-review-panel__title">{title}</span>
        <button
          type="button"
          className="figma-wizard-review-panel__chevron"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={title}
        >
          {open ? (
            <ChevronDown className="size-6" aria-hidden strokeWidth={2} />
          ) : (
            <ChevronRight className="size-6" aria-hidden strokeWidth={2} />
          )}
        </button>
      </header>
      {open ? <div className="figma-wizard-review-panel__body">{children}</div> : null}
    </section>
  );
}

function ReviewKv({
  label,
  value,
  valueTitle,
}: {
  label: string;
  value: ReactNode;
  valueTitle?: string;
}) {
  const truncate = typeof value === "string" && valueTitle;
  return (
    <div className="figma-wizard-review-kv">
      <dt className="figma-wizard-review-kv__label">{label}</dt>
      <dd
        className={
          truncate
            ? "figma-wizard-review-kv__value figma-wizard-review-kv__value--truncate"
            : "figma-wizard-review-kv__value"
        }
        title={valueTitle}
      >
        {value}
      </dd>
    </div>
  );
}

function ReviewMoneyKv({
  label,
  raw,
  locale,
  emptyLabel,
}: {
  label: string;
  raw: string;
  locale: string;
  emptyLabel: string;
}) {
  const formatted = formatWizardMoneyDisplay(raw, locale);
  return (
    <ReviewKv
      label={label}
      value={formatted ? <DirhamAmount value={formatted} /> : emptyLabel}
    />
  );
}


function WizardStep3ChangeSummaryRow({
  index,
  change,
  household,
  relLabels,
}: {
  index: number;
  change: WizardChangeBlock;
  household: HouseholdSearchResult;
  relLabels: RelationshipLabels;
}) {
  const tTypes = useTranslations("requestTypes");
  const allMembers = household.household.members;
  const summary = getWizardChangeCollapsedSummary(
    change,
    allMembers,
    relLabels,
    (key) => tTypes(key as "REPLACE_HOH")
  );
  const typeLabel = tTypes(change.requestType as "REPLACE_HOH");

  return (
    <div className="figma-wizard-change-collapsed__main">
      <span className="figma-wizard-changes-card__index figma-wizard-changes-card__index--collapsed">
        {index}
      </span>
      <span className="figma-wizard-change-collapsed__chip" title={typeLabel}>
        {truncateDisplayText(typeLabel)}
      </span>
      <p className="figma-wizard-change-collapsed__summary">• {summary}</p>
      {change.attachments.length > 0 ? (
        <span className="figma-wizard-change-collapsed__files">
          <Paperclip className="size-5 shrink-0" aria-hidden strokeWidth={2} />
          <span>{change.attachments.length}</span>
        </span>
      ) : null}
    </div>
  );
}

function ReviewAttachment({ file }: { file: WizardAttachment }) {
  const t = useTranslations("wizard.step3Review");
  const icon = isWizardUploadImage(file.mimeType, file.name) ? "/Image-40.svg" : "/PDF-40.svg";

  return (
    <li className="figma-wizard-review-attachment-card">
      <Image
        src={icon}
        alt=""
        width={36}
        height={36}
        unoptimized
        className="figma-wizard-review-attachment-card__icon"
      />
      <div className="figma-wizard-review-attachment-card__meta">
        <span className="figma-wizard-review-attachment-card__name">{file.name}</span>
        <span className="figma-wizard-review-attachment-card__size">
          {formatUploadSize(file.size)}
        </span>
      </div>
      <button
        type="button"
        className="figma-wizard-review-attachment-card__download"
        title={t("downloadPending")}
      >
        {t("download")}
      </button>
    </li>
  );
}