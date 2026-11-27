"use client";

import { X } from "lucide-react";
import { FigmaDateRangePickerField } from "@/components/ui/FigmaDatePickerPopover";
import { HubSidesheetDropdown } from "@/components/requests/list/HubSidesheetDropdown";
import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { REQUEST_TYPES } from "@/lib/constants";
import { BA_TABS } from "@/lib/constants";
import { BA_SH_HUB_STATUSES } from "@/lib/baShHubFilters";
import type { RcocStatus } from "@/types/rcoc.types";
import { useAuth } from "@/hooks/useAuth";
import type { AdvancedFiltersState } from "@/types/filter.types";

const EMPTY: AdvancedFiltersState = {
  requestType: "",
  requestStatus: "",
  cocStatus: "",
  createdBy: "",
  assignedTo: "",
  dueFrom: "",
  dueTo: "",
};

export function HubMoreFiltersSheet({
  open,
  draft,
  onChange,
  onClose,
  onClear,
  onApply,
  requestStatusTabs,
}: {
  open: boolean;
  draft: AdvancedFiltersState;
  onChange: (next: AdvancedFiltersState) => void;
  onClose: () => void;
  onClear: () => void;
  onApply: () => void;
  requestStatusTabs?: RcocStatus[];
}) {
  const t = useTranslations("ba.cm.advancedFilters");
  const tTypes = useTranslations("requestTypes");
  const tStatus = useTranslations("status");
  const { user } = useAuth();
  const statusTabs = requestStatusTabs ?? BA_TABS;

  const createdByOptions = useMemo(() => {
    const items = [{ value: "", label: t("any") }];
    if (user?.userId) {
      items.push({ value: user.userId, label: t("createdByOptions.me") });
    }
    items.push(
      { value: "persona:cm-no-sh", label: t("createdByOptions.caseManager2") },
      { value: "system", label: t("createdByOptions.system") }
    );
    return items;
  }, [user?.userId, t]);

  const assignedToOptions = useMemo(
    () => [
      { value: "", label: t("any") },
      { value: "role:CASE_MANAGER", label: t("assignedToOptions.caseManager") },
      {
        value: "role:BA_SECTION_HEAD",
        label: t("assignedToOptions.baSectionHead"),
      },
      {
        value: "role:AP_SECTION_HEAD",
        label: t("assignedToOptions.apSectionHead"),
      },
    ],
    [t]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  function set<K extends keyof AdvancedFiltersState>(key: K, value: string) {
    onChange({ ...draft, [key]: value });
  }

  return (
    <div className="hub-sidesheet" role="dialog" aria-modal aria-labelledby="hub-sidesheet-title">
      <button type="button" className="hub-sidesheet__backdrop" aria-label="Close" onClick={onClose} />
      <aside className="hub-sidesheet__panel">
        <header className="hub-sidesheet__header">
          <div>
            <h2 id="hub-sidesheet-title" className="hub-sidesheet__title">
              {t("title")}
            </h2>
            <p className="hub-sidesheet__subtitle">{t("subtitle")}</p>
          </div>
          <button type="button" className="hub-sidesheet__close" onClick={onClose} aria-label="Close">
            <X className="size-6" />
          </button>
        </header>

        <div className="hub-sidesheet__body">
          <HubSidesheetDropdown
            label={t("requestType")}
            value={draft.requestType}
            onChange={(v) => set("requestType", v)}
            options={[
              { value: "", label: t("any") },
              ...REQUEST_TYPES.map((type) => ({
                value: type,
                label: tTypes(type),
              })),
            ]}
          />
          <HubSidesheetDropdown
            label={t("requestStatus")}
            value={draft.requestStatus}
            onChange={(v) => set("requestStatus", v)}
            options={[
              { value: "", label: t("any") },
              ...statusTabs.map((s) => ({ value: s, label: tStatus(s) })),
            ]}
          />
          <HubSidesheetDropdown
            label={t("cocStatus")}
            value={draft.cocStatus}
            onChange={(v) => set("cocStatus", v)}
            options={[
              { value: "", label: t("any") },
              { value: "WAITING_FOR_OPEN_COC", label: tStatus("WAITING_FOR_OPEN_COC") },
              { value: "MERGED_INTO_OPEN_COC", label: tStatus("MERGED_INTO_OPEN_COC") },
              { value: "COC_CREATED", label: tStatus("COC_CREATED") },
            ]}
          />
          <HubSidesheetDropdown
            label={t("createdBy")}
            value={draft.createdBy}
            onChange={(v) => set("createdBy", v)}
            options={createdByOptions}
          />
          <HubSidesheetDropdown
            label={t("assignedTo")}
            value={draft.assignedTo}
            onChange={(v) => set("assignedTo", v)}
            options={assignedToOptions}
          />
          <FigmaDateRangePickerField
            dueFrom={draft.dueFrom}
            dueTo={draft.dueTo}
            onChangeFrom={(v) => set("dueFrom", v)}
            onChangeTo={(v) => set("dueTo", v)}
            dueDateLabel={t("dueDate")}
            fromLabel={t("from")}
            toLabel={t("to")}
            placeholder={t("datePlaceholder")}
          />
        </div>

        <footer className="hub-sidesheet__footer">
          <div className="hub-sidesheet__footer-row">
            <button type="button" className="hub-sidesheet__btn-outline" onClick={onClear}>
              {t("clear")}
            </button>
            <button type="button" className="hub-sidesheet__btn-primary" onClick={onApply}>
              {t("apply")}
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

export function emptyAdvancedFilters(): AdvancedFiltersState {
  return { ...EMPTY };
}
