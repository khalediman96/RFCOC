"use client";

import { AlertCircle, Paperclip, Plus } from "lucide-react";
import Image from "next/image";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useTranslations } from "next-intl";
import type { HouseholdSearchResult } from "@/types/household.types";
import {
  type Step2FormState,
  type WizardAttachment,
  type WizardChangeBlock,
  createEmptyChange,
} from "@/types/wizardChange.types";
import { REQUEST_TYPES } from "@/lib/constants";
import { HOH_CHANGE_REASONS, type HohChangeReason } from "@/lib/hohChangeReasons";
import { formatEmiratesId, truncateDisplayText } from "@/lib/formatters";
import { memberRelationshipDisplay, type RelationshipLabels } from "@/lib/memberGender";
import {
  getDuplicateChangeType,
  getDuplicateReplaceHohKey,
  isChangeComplete,
  isChangeInValidationConflict,
  normalizeEid,
} from "@/lib/wizardChangeValidation";
import {
  WIZARD_UPLOAD_MAX_BYTES,
  formatUploadSize,
  isWizardUploadAllowed,
  isWizardUploadImage,
} from "@/lib/wizardUpload";
import { WizardListSelect } from "@/components/requests/wizard/WizardListSelect";
import { WizardHohInfoCard } from "@/components/requests/wizard/WizardHohInfoCard";
import { WizardEmpowermentDetailsFields } from "@/components/requests/wizard/WizardEmpowermentDetailsFields";
import { WizardRemoveChangeSheet } from "@/components/requests/wizard/WizardRemoveChangeSheet";
import { getWizardChangeCollapsedSummary } from "@/lib/wizardChangeSummary";
import { cn } from "@/lib/utils";

const JUSTIFY_MAX = 1000;
const NOTES_MAX = 1000;

export type { Step2FormState } from "@/types/wizardChange.types";

export function WizardStep2RequestedChanges({
  household,
  form,
  onFormChange,
}: {
  household: HouseholdSearchResult;
  form: Step2FormState;
  onFormChange: (patch: Partial<Step2FormState>) => void;
}) {
  const t = useTranslations("wizard.step2Change");
  const tTypes = useTranslations("requestTypes");

  const step2ValidationError = getStep2ValidationError(form.changes, t, tTypes);
  const [removeConfirmId, setRemoveConfirmId] = useState<string | null>(null);

  const updateChange = useCallback(
    (id: string, patch: Partial<WizardChangeBlock>) => {
      onFormChange({
        changes: form.changes.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      });
    },
    [form.changes, onFormChange]
  );

  const saveChange = (id: string) => {
    const change = form.changes.find((c) => c.id === id);
    if (!change || !isChangeComplete(change)) return;
    if (isChangeInValidationConflict(change, form.changes)) return;
    if (step2ValidationError) return;
    const committed = form.committedChangeIds.includes(id)
      ? form.committedChangeIds
      : [...form.committedChangeIds, id];
    onFormChange({
      committedChangeIds: committed,
      activeChangeId: null,
      uploadError: null,
    });
  };

  const canAddAnother =
    form.activeChangeId === null &&
    form.changes.length > 0 &&
    form.changes.every(
      (c) => form.committedChangeIds.includes(c.id) && isChangeComplete(c)
    );

  const addAnother = () => {
    if (!canAddAnother) return;
    const next = createEmptyChange();
    onFormChange({
      changes: [...form.changes, next],
      activeChangeId: next.id,
      committedChangeIds: form.committedChangeIds,
      uploadError: null,
    });
  };

  const removeChange = (id: string) => {
    if (form.changes.length <= 1) {
      const fresh = createEmptyChange();
      onFormChange({
        changes: [fresh],
        activeChangeId: fresh.id,
        committedChangeIds: [],
        uploadError: null,
      });
      return;
    }
    const next = form.changes.filter((c) => c.id !== id);
    const committed = form.committedChangeIds.filter((cid) => cid !== id);
    let activeChangeId = form.activeChangeId;
    if (form.activeChangeId === id) {
      const last = next[next.length - 1]!;
      activeChangeId = committed.includes(last.id) ? null : last.id;
    }
    onFormChange({ changes: next, committedChangeIds: committed, activeChangeId });
  };

  const openEdit = (id: string) => {
    onFormChange({
      activeChangeId: id,
      committedChangeIds: form.committedChangeIds.filter((cid) => cid !== id),
      uploadError: null,
    });
  };

  const requestRemove = (id: string) => {
    setRemoveConfirmId(id);
  };

  const confirmRemove = () => {
    if (!removeConfirmId) return;
    removeChange(removeConfirmId);
    setRemoveConfirmId(null);
  };

  return (
    <div className="figma-wizard-step2-stack">
      {form.changes.map((change, index) => {
        const isActive = change.id === form.activeChangeId;
        const isCommitted =
          form.committedChangeIds.includes(change.id) && !isActive;

        if (isCommitted) {
          return (
            <CollapsedChangeRow
              key={change.id}
              index={index + 1}
              change={change}
              household={household}
              t={t}
              tTypes={tTypes}
              onEdit={() => openEdit(change.id)}
              onRemove={() => requestRemove(change.id)}
            />
          );
        }

        if (!isActive) {
          return null;
        }

        const canSave =
          isChangeComplete(change) &&
          !isChangeInValidationConflict(change, form.changes) &&
          !step2ValidationError;

        return (
          <section key={change.id} className="figma-wizard-step-card figma-wizard-step2-panel">
            <div className="figma-wizard-step2-panel__body">
              <div className="figma-wizard-changes-card__heading figma-wizard-changes-card__heading--with-actions">
                <div className="figma-wizard-changes-card__heading-start">
                  <span className="figma-wizard-changes-card__index" aria-hidden>
                    {index + 1}
                  </span>
                  <h2 className="figma-wizard-changes-card__change-title">
                    {t("changeNumber", { n: index + 1 })}
                  </h2>
                </div>
                <div className="figma-wizard-change-collapsed__actions">
                  <button
                    type="button"
                    className="figma-wizard-change-collapsed__icon-btn"
                    onClick={() => requestRemove(change.id)}
                  >
                    <Image
                      src="/trash.svg"
                      alt={t("removeChange")}
                      width={24}
                      height={24}
                      unoptimized
                    />
                  </button>
                </div>
              </div>

              <ExpandedChangeForm
                change={change}
                changes={form.changes}
                step2ValidationError={step2ValidationError}
                household={household}
                uploadError={form.uploadError}
                canSave={canSave}
                onSave={() => saveChange(change.id)}
                onChange={(patch) => updateChange(change.id, patch)}
                onUploadError={(uploadError) => onFormChange({ uploadError })}
                onFilesAdded={(files) => {
                  updateChange(change.id, {
                    attachments: [...change.attachments, ...files],
                  });
                  onFormChange({ uploadError: null });
                }}
                onRemoveAttachment={(attachmentId) =>
                  updateChange(change.id, {
                    attachments: change.attachments.filter((a) => a.id !== attachmentId),
                  })
                }
              />
            </div>
          </section>
        );
      })}

      <div className="figma-wizard-step2-stack__add">
        <button
          type="button"
          className="figma-wizard-add-change figma-wizard-add-change--outline"
          onClick={addAnother}
          disabled={!canAddAnother}
        >
          <Plus className="size-5 shrink-0" strokeWidth={2} aria-hidden />
          {t("addAnotherChange")}
        </button>
      </div>

      <WizardRemoveChangeSheet
        open={removeConfirmId !== null}
        onClose={() => setRemoveConfirmId(null)}
        onConfirm={confirmRemove}
      />
    </div>
  );
}

function ExpandedChangeForm({
  change,
  changes,
  step2ValidationError,
  household,
  uploadError,
  canSave,
  onSave,
  onChange,
  onUploadError,
  onFilesAdded,
  onRemoveAttachment,
}: {
  change: WizardChangeBlock;
  changes: WizardChangeBlock[];
  step2ValidationError: string | null;
  household: HouseholdSearchResult;
  uploadError: string | null;
  canSave: boolean;
  onSave: () => void;
  onChange: (patch: Partial<WizardChangeBlock>) => void;
  onUploadError: (msg: string | null) => void;
  onFilesAdded: (files: WizardAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
}) {
  const t = useTranslations("wizard.step2Change");
  const tTypes = useTranslations("requestTypes");
  const tReasons = useTranslations("wizard.hohChangeReasons");

  const currentHoh =
    household.household.members.find((m) => m.isHeadOfHousehold) ??
    household.household.members[0];

  const allMembers = household.household.members;

  const relLabels = useMemo<RelationshipLabels>(
    () => ({
      wife: t("relationshipWife"),
      husband: t("relationshipHusband"),
    }),
    [t]
  );

  const eligibleNewHoh = useMemo(
    () =>
      allMembers.filter((m) => !m.isHeadOfHousehold && m.isEligibleHoH !== false),
    [allMembers]
  );

  const selectedNew = useMemo(() => {
    const id = normalizeEid(change.newHoHEmiratesId);
    if (!id) return undefined;
    return household.household.members.find((m) => normalizeEid(m.emiratesId) === id);
  }, [change.newHoHEmiratesId, household.household.members]);

  const validationConflict = isChangeInValidationConflict(change, changes);

  const duplicateNewHoh =
    change.requestType === "REPLACE_HOH" && validationConflict && Boolean(step2ValidationError);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const ingestFiles = (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const accepted: WizardAttachment[] = [];
    for (const file of Array.from(fileList)) {
      if (!isWizardUploadAllowed(file)) {
        onUploadError(t("uploadFormatError"));
        return;
      }
      if (file.size > WIZARD_UPLOAD_MAX_BYTES) {
        onUploadError(t("uploadSizeError"));
        return;
      }
      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        mimeType: file.type || "application/octet-stream",
      });
    }
    if (accepted.length) onFilesAdded(accepted);
  };

  const patchRequestType = (value: string) => {
    onChange({
      requestType: value,
      hohReason: "",
      newHoHEmiratesId: "",
      beneficiaryEmiratesId: "",
      empowermentEmployer: "",
      empowermentSector: "",
      empowermentJobType: "",
      empowermentJobTitle: "",
      empowermentMonthlySalary: "",
      empowermentWorkDate: "",
      empowermentHousingType: "",
      changeJustification: "",
      changeNotes: "",
      attachments: [],
    });
  };

  const changeTypeField = (
    <WizardField label={t("changeTypeLabel")} required>
      <WizardListSelect
        value={change.requestType}
        placeholder={t("changeTypePlaceholder")}
        required
        options={REQUEST_TYPES.map((type) => ({
          value: type,
          label: tTypes(type),
        }))}
        onChange={patchRequestType}
      />
    </WizardField>
  );

  const typeUsesInlineRow =
    change.requestType === "ADDITIONAL_INCOME" ||
    change.requestType === "EMPOWERED" ||
    change.requestType === "INCORRECT_DETAILS" ||
    change.requestType === "OTHER";
  const showTopLevelChangeType = !typeUsesInlineRow;

  return (
    <>
      {showTopLevelChangeType ? changeTypeField : null}

      {change.requestType &&
      change.requestType !== "REPLACE_HOH" &&
      validationConflict &&
      step2ValidationError ? (
        <WizardValidationAlert message={step2ValidationError} />
      ) : null}

      {!change.requestType ? null : change.requestType === "REPLACE_HOH" ? (
        <>
          <div className="figma-wizard-changes-card__row-2">
            <WizardField label={t("hohReasonLabel")} required>
              <WizardListSelect
                value={change.hohReason}
                placeholder={t("selectReason")}
                required
                options={HOH_CHANGE_REASONS.map((key) => ({
                  value: key,
                  label: tReasons(key),
                }))}
                onChange={(value) =>
                  onChange({ hohReason: value as HohChangeReason | "" })
                }
              />
            </WizardField>

            <WizardField label={t("newHohSelectLabel")} required>
              <WizardListSelect
                value={change.newHoHEmiratesId}
                placeholder={t("selectNewHoh")}
                required
                options={eligibleNewHoh.map((m) => ({
                  value: m.emiratesId,
                  label: `${formatEmiratesId(m.emiratesId)} - ${memberRelationshipDisplay(m, relLabels, allMembers)}`,
                }))}
                onChange={(value) => onChange({ newHoHEmiratesId: value })}
              />
            </WizardField>
          </div>

          <div className="figma-wizard-hoh-compare">
            <WizardHohInfoCard
              title={t("currentHohTitle")}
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
              title={t("newHohTitle")}
              member={selectedNew}
              mode="new"
              allMembers={allMembers}
              relLabels={relLabels}
              hasError={duplicateNewHoh}
            />
          </div>

          {duplicateNewHoh && step2ValidationError ? (
            <WizardValidationAlert message={step2ValidationError} />
          ) : null}

          <WizardField label={t("justificationLabel")} required>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeJustification}
              maxLength={JUSTIFY_MAX}
              placeholder={t("justificationPlaceholder")}
              onChange={(e) => onChange({ changeJustification: e.target.value })}
              aria-required
            />
            <CharCount value={change.changeJustification.length} max={JUSTIFY_MAX} t={t} />
          </WizardField>

          <WizardField label={t("notesLabel")}>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeNotes}
              maxLength={NOTES_MAX}
              placeholder={t("notesPlaceholder")}
              onChange={(e) => onChange({ changeNotes: e.target.value })}
            />
            <CharCount value={change.changeNotes.length} max={NOTES_MAX} t={t} />
          </WizardField>

          <ChangeAttachmentsField
            change={change}
            fileInputRef={fileInputRef}
            uploadError={uploadError}
            onIngestFiles={ingestFiles}
            onRemoveAttachment={onRemoveAttachment}
          />
        </>
      ) : change.requestType === "ADDITIONAL_INCOME" ? (
        <>
          <div className="figma-wizard-changes-card__row-2">
            {changeTypeField}
            <WizardField label={t("beneficiaryLabel")} required>
              <WizardListSelect
                value={change.beneficiaryEmiratesId}
                placeholder={t("selectBeneficiary")}
                required
                options={allMembers.map((m) => ({
                  value: m.emiratesId,
                  label: `${formatEmiratesId(m.emiratesId)} - ${memberRelationshipDisplay(m, relLabels, allMembers)}`,
                }))}
                onChange={(value) => onChange({ beneficiaryEmiratesId: value })}
              />
            </WizardField>
          </div>

          <WizardField label={t("incomeJustificationLabel")} required>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeJustification}
              maxLength={JUSTIFY_MAX}
              placeholder={t("incomeJustificationPlaceholder")}
              onChange={(e) => onChange({ changeJustification: e.target.value })}
              aria-required
            />
            <CharCount value={change.changeJustification.length} max={JUSTIFY_MAX} t={t} />
          </WizardField>

          <WizardField label={t("notesLabel")}>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeNotes}
              maxLength={NOTES_MAX}
              placeholder={t("incomeNotesPlaceholder")}
              onChange={(e) => onChange({ changeNotes: e.target.value })}
            />
            <CharCount value={change.changeNotes.length} max={NOTES_MAX} t={t} />
          </WizardField>

          <ChangeAttachmentsField
            change={change}
            fileInputRef={fileInputRef}
            uploadError={uploadError}
            onIngestFiles={ingestFiles}
            onRemoveAttachment={onRemoveAttachment}
          />
        </>
      ) : change.requestType === "INCORRECT_DETAILS" || change.requestType === "OTHER" ? (
        <>
          <div className="figma-wizard-changes-card__row-2">
            {changeTypeField}
            <WizardField label={t("beneficiaryLabel")} required>
              <WizardListSelect
                value={change.beneficiaryEmiratesId}
                placeholder={t("selectBeneficiary")}
                required
                options={allMembers.map((m) => ({
                  value: m.emiratesId,
                  label: `${formatEmiratesId(m.emiratesId)} - ${memberRelationshipDisplay(m, relLabels, allMembers)}`,
                }))}
                onChange={(value) => onChange({ beneficiaryEmiratesId: value })}
              />
            </WizardField>
          </div>

          <WizardField label={t("incomeJustificationLabel")} required>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeJustification}
              maxLength={JUSTIFY_MAX}
              placeholder={t("incomeJustificationPlaceholder")}
              onChange={(e) => onChange({ changeJustification: e.target.value })}
              aria-required
            />
            <CharCount value={change.changeJustification.length} max={JUSTIFY_MAX} t={t} />
          </WizardField>

          <WizardField label={t("notesLabel")}>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeNotes}
              maxLength={NOTES_MAX}
              placeholder={t("notesPlaceholder")}
              onChange={(e) => onChange({ changeNotes: e.target.value })}
            />
            <CharCount value={change.changeNotes.length} max={NOTES_MAX} t={t} />
          </WizardField>

          <ChangeAttachmentsField
            change={change}
            fileInputRef={fileInputRef}
            uploadError={uploadError}
            onIngestFiles={ingestFiles}
            onRemoveAttachment={onRemoveAttachment}
          />
        </>
      ) : change.requestType === "EMPOWERED" ? (
        <div className="figma-wizard-empowered-form">
          <div className="figma-wizard-changes-card__row-2">
            {changeTypeField}
            <WizardField label={t("beneficiaryLabel")} required>
              <WizardListSelect
                value={change.beneficiaryEmiratesId}
                placeholder={t("selectBeneficiary")}
                required
                options={allMembers.map((m) => ({
                  value: m.emiratesId,
                  label: `${formatEmiratesId(m.emiratesId)} - ${memberRelationshipDisplay(m, relLabels, allMembers)}`,
                }))}
                onChange={(value) => onChange({ beneficiaryEmiratesId: value })}
              />
            </WizardField>
          </div>

          <WizardEmpowermentDetailsFields change={change} onChange={onChange} />

          <WizardField label={t("incomeJustificationLabel")} required>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeJustification}
              maxLength={JUSTIFY_MAX}
              placeholder={t("incomeJustificationPlaceholder")}
              onChange={(e) => onChange({ changeJustification: e.target.value })}
              aria-required
            />
            <CharCount value={change.changeJustification.length} max={JUSTIFY_MAX} t={t} />
          </WizardField>

          <WizardField label={t("notesLabel")}>
            <textarea
              className="figma-wizard-field-sand figma-wizard-field-sand--area"
              value={change.changeNotes}
              maxLength={NOTES_MAX}
              placeholder={t("incomeNotesPlaceholder")}
              onChange={(e) => onChange({ changeNotes: e.target.value })}
            />
            <CharCount value={change.changeNotes.length} max={NOTES_MAX} t={t} />
          </WizardField>

          <ChangeAttachmentsField
            change={change}
            fileInputRef={fileInputRef}
            uploadError={uploadError}
            onIngestFiles={ingestFiles}
            onRemoveAttachment={onRemoveAttachment}
          />
        </div>
      ) : (
        <p className="figma-wizard-changes-card__generic">{t("genericHint")}</p>
      )}

      <div className="figma-wizard-change-save-footer">
        <button
          type="button"
          className="figma-wizard-action-bar__btn figma-wizard-action-bar__btn--continue"
          disabled={!canSave}
          onClick={onSave}
        >
          {t("saveChange")}
        </button>
      </div>
    </>
  );
}

function CollapsedChangeRow({
  index,
  change,
  household,
  t,
  tTypes,
  onEdit,
  onRemove,
}: {
  index: number;
  change: WizardChangeBlock;
  household: HouseholdSearchResult;
  t: ReturnType<typeof useTranslations>;
  tTypes: ReturnType<typeof useTranslations>;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const allMembers = household.household.members;
  const relLabels: RelationshipLabels = {
    wife: t("relationshipWife"),
    husband: t("relationshipHusband"),
  };
  const summary = getWizardChangeCollapsedSummary(
    change,
    allMembers,
    relLabels,
    (key) => tTypes(key as "REPLACE_HOH")
  );
  const typeLabel = tTypes(change.requestType as "REPLACE_HOH");

  return (
    <div className="figma-wizard-change-collapsed">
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
      <div className="figma-wizard-change-collapsed__actions">
        <button type="button" className="figma-wizard-change-collapsed__icon-btn" onClick={onEdit}>
          <Image src="/edit-pencil.svg" alt={t("editChange")} width={24} height={24} unoptimized />
        </button>
        <button
          type="button"
          className="figma-wizard-change-collapsed__icon-btn"
          onClick={onRemove}
        >
          <Image src="/trash.svg" alt={t("removeChange")} width={24} height={24} unoptimized />
        </button>
      </div>
    </div>
  );
}

function ChangeAttachmentsField({
  change,
  fileInputRef,
  uploadError,
  onIngestFiles,
  onRemoveAttachment,
}: {
  change: WizardChangeBlock;
  fileInputRef: RefObject<HTMLInputElement | null>;
  uploadError: string | null;
  onIngestFiles: (fileList: FileList | null) => void;
  onRemoveAttachment: (id: string) => void;
}) {
  const t = useTranslations("wizard.step2Change");

  return (
    <WizardField label={t("attachmentsLabel")}>
      <input
        ref={fileInputRef}
        type="file"
        className="sr-only"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        multiple
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onIngestFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <div
        className="figma-wizard-upload-zone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onIngestFiles(e.dataTransfer.files);
        }}
      >
        <Image
          src="/upload.svg"
          alt=""
          width={34}
          height={34}
          className="figma-wizard-upload-zone__icon"
          unoptimized
        />
        <p className="figma-wizard-upload-zone__lead">{t("uploadLead")}</p>
        <p className="figma-wizard-upload-zone__hint">{t("uploadHint")}</p>
        <div className="figma-wizard-upload-zone__or">
          <span className="figma-wizard-upload-zone__or-line" aria-hidden />
          <span>{t("uploadOr")}</span>
          <span className="figma-wizard-upload-zone__or-line" aria-hidden />
        </div>
        <button
          type="button"
          className="figma-wizard-upload-zone__browse"
          onClick={() => fileInputRef.current?.click()}
        >
          {t("browseFiles")}
        </button>
      </div>
      {uploadError ? (
        <p className="figma-wizard-upload-error" role="alert">
          {uploadError}
        </p>
      ) : null}
      {change.attachments.length > 0 ? (
        <ul className="figma-wizard-uploaded-list">
          {change.attachments.map((file) => (
            <UploadedFileRow
              key={file.id}
              file={file}
              onRemove={() => onRemoveAttachment(file.id)}
            />
          ))}
        </ul>
      ) : null}
    </WizardField>
  );
}

function UploadedFileRow({ file, onRemove }: { file: WizardAttachment; onRemove: () => void }) {
  const t = useTranslations("wizard.step2Change");
  const icon = isWizardUploadImage(file.mimeType, file.name) ? "/Image-40.svg" : "/PDF-40.svg";

  return (
    <li className="figma-wizard-uploaded-file">
      <button
        type="button"
        className="figma-wizard-uploaded-file__remove"
        onClick={onRemove}
        aria-label={t("removeAttachment")}
      >
        <Image src="/close.svg" alt="" width={24} height={24} unoptimized />
      </button>
      <div className="figma-wizard-uploaded-file__head">
        <Image src={icon} alt="" width={36} height={36} unoptimized className="shrink-0" />
        <div className="figma-wizard-uploaded-file__meta">
          <span className="figma-wizard-uploaded-file__name">{file.name}</span>
          <span className="figma-wizard-uploaded-file__size">{formatUploadSize(file.size)}</span>
        </div>
      </div>
      <div className="figma-wizard-uploaded-file__progress-row">
        <div className="figma-wizard-uploaded-file__progress" aria-hidden>
          <div className="figma-wizard-uploaded-file__progress-fill" />
        </div>
        <span className="figma-wizard-uploaded-file__pct">{t("uploadComplete")}</span>
      </div>
    </li>
  );
}

function WizardField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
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

function CharCount({
  value,
  max,
  t,
}: {
  value: number;
  max: number;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <div className="figma-wizard-char-count">
      <span>{t("characters")}</span>
      <span>
        {value} / {max}
      </span>
    </div>
  );
}

function WizardValidationAlert({ message }: { message: string }) {
  return (
    <div className="figma-wizard-duplicate-alert" role="alert">
      <div className="figma-wizard-duplicate-alert__card">
        <AlertCircle
          className="figma-wizard-duplicate-alert__icon"
          aria-hidden
          strokeWidth={1.5}
        />
        <p className="figma-wizard-duplicate-alert__text">{message}</p>
      </div>
    </div>
  );
}

function getStep2ValidationError(
  changes: WizardChangeBlock[],
  t: ReturnType<typeof useTranslations>,
  tTypes: ReturnType<typeof useTranslations>
): string | null {
  const dupType = getDuplicateChangeType(changes);
  if (dupType) {
    if (dupType === "REPLACE_HOH") return t("onlyOneReplaceHoh");
    return t("duplicateChangeType", { type: tTypes(dupType) });
  }
  if (getDuplicateReplaceHohKey(changes)) return t("duplicateReplaceHoh");
  return null;
}

export function isStep2Valid(form: Step2FormState): boolean {
  if (form.activeChangeId !== null) return false;
  if (getDuplicateChangeType(form.changes)) return false;
  if (getDuplicateReplaceHohKey(form.changes)) return false;
  return (
    form.changes.length > 0 &&
    form.changes.every(
      (c) => form.committedChangeIds.includes(c.id) && isChangeComplete(c)
    )
  );
}