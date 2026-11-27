"use client";

import { type ReactNode } from "react";
import { FigmaDatePickerField } from "@/components/ui/FigmaDatePickerPopover";
import { useTranslations } from "next-intl";
import type { WizardChangeBlock } from "@/types/wizardChange.types";
import { SalaryAmountInput } from "@/components/requests/wizard/SalaryAmountInput";
import {
  EMPOWERMENT_HOUSING_TYPES,
  EMPOWERMENT_JOB_TYPES,
  EMPOWERMENT_SECTORS,
} from "@/lib/empowermentOptions";
import { WizardListSelect } from "@/components/requests/wizard/WizardListSelect";

export function WizardEmpowermentDetailsFields({
  change,
  onChange,
}: {
  change: WizardChangeBlock;
  onChange: (patch: Partial<WizardChangeBlock>) => void;
}) {
  const t = useTranslations("wizard.step2Change");
  const tOpt = useTranslations("wizard.empowermentOptions");
  return (
    <div className="figma-wizard-empowerment-block">
      <h3 id="empowerment-details-title" className="figma-wizard-empowerment-block__title">
        {t("empowermentDetailsTitle")}
      </h3>

      <section
        className="figma-wizard-empowerment-panel"
        aria-labelledby="empowerment-details-title"
      >
        <EmpowermentField label={t("empowermentEmployerLabel")}>
          <input
            type="text"
            className="figma-wizard-field-sand figma-wizard-field-sand--input"
            value={change.empowermentEmployer}
            placeholder={t("empowermentEmployerPlaceholder")}
            onChange={(e) => onChange({ empowermentEmployer: e.target.value })}
          />
        </EmpowermentField>

        <div className="figma-wizard-changes-card__row-3 figma-wizard-changes-card__row-3--sector-job">
          <EmpowermentField label={t("empowermentSectorLabel")}>
            <WizardListSelect
              value={change.empowermentSector}
              placeholder={t("empowermentSectorPlaceholder")}
              options={EMPOWERMENT_SECTORS.map((key) => ({
                value: key,
                label: tOpt(`sector.${key}`),
              }))}
              onChange={(value) => onChange({ empowermentSector: value })}
            />
          </EmpowermentField>

          <EmpowermentField label={t("empowermentJobTypeLabel")}>
            <WizardListSelect
              value={change.empowermentJobType}
              placeholder={t("empowermentJobTypePlaceholder")}
              options={EMPOWERMENT_JOB_TYPES.map((key) => ({
                value: key,
                label: tOpt(`jobType.${key}`),
              }))}
              onChange={(value) => onChange({ empowermentJobType: value })}
            />
          </EmpowermentField>

          <EmpowermentField label={t("empowermentJobTitleLabel")}>
            <input
              type="text"
              className="figma-wizard-field-sand figma-wizard-field-sand--input"
              value={change.empowermentJobTitle}
              placeholder={t("empowermentJobTitlePlaceholder")}
              onChange={(e) => onChange({ empowermentJobTitle: e.target.value })}
            />
          </EmpowermentField>
        </div>

        <div className="figma-wizard-changes-card__row-3 figma-wizard-changes-card__row-3--empower">
        <EmpowermentField label={t("empowermentSalaryLabel")} required>
          <SalaryAmountInput
            className="figma-wizard-field-sand figma-wizard-field-sand--input figma-wizard-field-sand--amount"
            value={change.empowermentMonthlySalary}
            placeholder={t("empowermentSalaryPlaceholder")}
            required
            onChange={(empowermentMonthlySalary) => onChange({ empowermentMonthlySalary })}
          />
        </EmpowermentField>

        <EmpowermentField label={t("empowermentWorkDateLabel")} required>
          <FigmaDatePickerField
            mode="date"
            value={change.empowermentWorkDate}
            onChange={(empowermentWorkDate) => onChange({ empowermentWorkDate })}
            placeholder={t("empowermentWorkDatePlaceholder")}
            ariaLabel={t("empowermentWorkDateLabel")}
          />
        </EmpowermentField>

        <EmpowermentField label={t("empowermentHousingLabel")}>
          <WizardListSelect
            value={change.empowermentHousingType}
            placeholder={t("empowermentHousingPlaceholder")}
            options={EMPOWERMENT_HOUSING_TYPES.map((key) => ({
              value: key,
              label: tOpt(`housing.${key}`),
            }))}
            onChange={(value) => onChange({ empowermentHousingType: value })}
          />
        </EmpowermentField>
        </div>
      </section>
    </div>
  );
}

function EmpowermentField({
  label,
  children,
  required,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <div className="figma-wizard-changes-field">
      <span className="figma-wizard-changes-field__label">
        {label}
        {required ? <span className="figma-wizard-changes-field__req">*</span> : null}
      </span>
      {children}
    </div>
  );
}