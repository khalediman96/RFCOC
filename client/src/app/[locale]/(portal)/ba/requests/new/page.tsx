"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { householdService } from "@/services/household.service";
import { rcocService } from "@/services/rcoc.service";
import { StatusBanner } from "@/components/layout/StatusBanner";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { BaWizardStepper } from "@/components/requests/wizard/BaWizardStepper";
import { HouseholdLookupSuccess } from "@/components/requests/wizard/HouseholdLookupSuccess";
import { WizardStepActionBar } from "@/components/requests/wizard/WizardStepActionBar";
import { WizardStep3Review } from "@/components/requests/wizard/WizardStep3Review";
import { WizardCancelRequestSheet } from "@/components/requests/wizard/WizardCancelRequestSheet";
import { WizardSubmitRequestSheet } from "@/components/requests/wizard/WizardSubmitRequestSheet";
import { WizardDraftOnlySheet } from "@/components/requests/wizard/WizardDraftOnlySheet";
import {
  WizardStep2RequestedChanges,
  isStep2Valid,
} from "@/components/requests/wizard/WizardStep2RequestedChanges";
import { useAuth } from "@/hooks/useAuth";
import { displayRequestNumber } from "@/lib/formatters";
import { normalizeEid } from "@/lib/wizardChangeValidation";
import {
  initialStep2FormState,
  isStep2FormState,
  normalizeStep2FormState,
  type Step2FormState,
} from "@/types/wizardChange.types";
import type { HouseholdSearchResult } from "@/types/household.types";
import {
  clearWizardSession,
  readWizardSession,
  writeWizardSession,
} from "@/lib/wizardSession";

function canStartNewRequest(result: HouseholdSearchResult) {
  return !result.eligibility.applicationRejected;
}

export default function NewBaRequestPage() {
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeDraftId = searchParams.get("draftId");
  const t = useTranslations("wizard");
  const tNew = useTranslations("wizard.newRequest");
  const tCm = useTranslations("ba.cm");
  const tCommon = useTranslations("common");
  const tBa = useTranslations("ba");
  const tHouseholdResult = useTranslations("wizard.householdResult");
  const tDraftSaved = useTranslations("wizard.draftSaved");
  const { user } = useAuth();
  const isCaseManager = user?.role === "CASE_MANAGER";

  const [step, setStep] = useState(1);
  const [search, setSearch] = useState("");
  const [household, setHousehold] = useState<HouseholdSearchResult | null>(null);
  const [step2Form, setStep2Form] = useState<Step2FormState>(initialStep2FormState);
  const [justification, setJustification] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  /** Household details show only after an explicit search (or resuming a draft). */
  const [lookupSettled, setLookupSettled] = useState(false);
  const [savedDraft, setSavedDraft] = useState<{ id: string; requestNumber: string } | null>(null);
  const [showDraftSavedBanner, setShowDraftSavedBanner] = useState(false);
  const [draftSaving, setDraftSaving] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [draftOnlyOpen, setDraftOnlyOpen] = useState(false);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(Boolean(resumeDraftId));
  const [sessionHydrated, setSessionHydrated] = useState(() => !resumeDraftId);

  const listHref = `/${locale}/ba/requests`;
  const cmNoDirectSectionHead = isCaseManager && !user?.directSectionHeadId;

  useEffect(() => {
    if (resumeDraftId) return;
    clearWizardSession();
    setSessionHydrated(true);
  }, [resumeDraftId]);

  useEffect(() => {
    if (!resumeDraftId) return;
    let cancelled = false;
    void (async () => {
      setResumeLoading(true);
      setError(null);
      try {
        const rcoc = await rcocService.get(resumeDraftId);
        if (cancelled) return;
        if (rcoc.status !== "IN_PREPARATION" && rcoc.status !== "RETURNED_TO_CM") {
          router.replace(`/${locale}/ba/requests/${resumeDraftId}`);
          return;
        }
        const requestNumber = displayRequestNumber(rcoc);
        setSavedDraft({ id: rcoc._id, requestNumber });
        setShowDraftSavedBanner(true);

        const ws = rcoc.wizardState;
        if (ws?.step2Form && isStep2FormState(ws.step2Form)) {
          setStep2Form(normalizeStep2FormState(ws.step2Form));
        }
        if (typeof ws?.justification === "string") {
          setJustification(ws.justification);
        }
        const lookup = (typeof ws?.search === "string" && ws.search) || rcoc.sspNumber;
        let householdLoaded = false;
        if (lookup) {
          setSearch(lookup);
          try {
            const result = await householdService.search(lookup);
            if (!cancelled) {
              setHousehold(result);
              setLookupSettled(true);
              householdLoaded = true;
            }
          } catch {
            if (!cancelled) {
              setHousehold(null);
              setLookupError(tNew("notFound"));
            }
          }
        }
        const resumeStep = rcoc.wizardStep ?? 1;
        const session = readWizardSession();
        const sessionStep =
          session?.draftId === resumeDraftId && session.step >= 1 ? session.step : 1;
        const mergedStep = Math.max(resumeStep, sessionStep);
        const canResumeStep = householdLoaded && mergedStep >= 2;
        if (!cancelled) {
          setStep(canResumeStep ? mergedStep : 1);
        }
      } catch {
        if (!cancelled) setError(tNew("loadDraftFailed"));
      } finally {
        if (!cancelled) {
          setResumeLoading(false);
          setSessionHydrated(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [locale, resumeDraftId, router, tNew]);

  useEffect(() => {
    if (!household || !sessionHydrated) return;
    writeWizardSession({
      step,
      search,
      householdSsp: household.household.sspNumber,
      step2Form,
      justification,
      draftId: savedDraft?.id ?? resumeDraftId ?? null,
    });
  }, [
    step,
    search,
    household,
    step2Form,
    justification,
    savedDraft?.id,
    resumeDraftId,
    sessionHydrated,
  ]);

  useEffect(() => {
    if (!savedDraft?.id || !household) return;
    const timer = window.setTimeout(() => {
      void rcocService
        .update(savedDraft.id, {
          householdId: household.household._id,
          wizardStep: step,
          wizardState: {
            search: household.household.sspNumber,
            step2Form: normalizeStep2FormState(step2Form),
            justification,
          },
        })
        .catch(() => {
          /* silent; sessionStorage still holds progress */
        });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [savedDraft?.id, household, step, step2Form, justification]);

  const steps = useMemo(
    () => [
      { label: t("step1") },
      { label: t("step2") },
      { label: t("step3") },
    ],
    [t]
  );

  const step1Success =
    lookupSettled &&
    household &&
    !lookupLoading &&
    canStartNewRequest(household) &&
    step === 1;

  const wizardTitle =
    step === 3
      ? t("step3")
      : step >= 2
        ? t("step2")
        : step1Success
          ? tNew("lookupTitle")
          : tNew("pageTitle");

  return (
    <div className="figma-rcoc-wizard">
      {isCaseManager ? (
        <PortalPageHead
          homeHref={`/${locale}`}
          parentBreadcrumb={{ label: tCm("breadcrumb"), href: listHref }}
          breadcrumb={tBa("newRequest")}
          title={wizardTitle}
          subtitle={tCm("pageSubtitle")}
          backHref={listHref}
          householdFoundBanner={!!step1Success}
          draftSavedRequestNumber={
            showDraftSavedBanner ? savedDraft?.requestNumber ?? null : null
          }
        />
      ) : (
        <>
          <h1 className="figma-hub__page-title">{wizardTitle}</h1>
          <p className="figma-hub__page-subtitle">{tCm("pageSubtitle")}</p>
          {showDraftSavedBanner && savedDraft?.requestNumber ? (
            <div className="figma-wizard-draft-saved-banner figma-wizard-draft-saved-banner--inline" role="status">
              <Info className="figma-wizard-draft-saved-banner__icon" aria-hidden strokeWidth={2} />
              <p className="figma-wizard-draft-saved-banner__text">
                <span className="figma-wizard-draft-saved-banner__label">{tDraftSaved("label")}</span>
                <span className="figma-wizard-draft-saved-banner__id">{savedDraft.requestNumber}</span>
              </p>
            </div>
          ) : null}
          {step1Success ? (
            <div className="figma-wizard-found-banner figma-wizard-found-banner--inline" role="status">
              <CheckCircle2 className="shrink-0" aria-hidden strokeWidth={2} />
              <p>{tHouseholdResult("found")}</p>
            </div>
          ) : null}
        </>
      )}

      {error && step !== 3 ? (
        <StatusBanner tone="danger" className="mb-4">
          {error}
        </StatusBanner>
      ) : null}

      {resumeLoading || !sessionHydrated ? (
        <div className="figma-wizard-lookup-loader" role="status" aria-live="polite">
          <Loader2 className="figma-wizard-lookup-loader__icon" aria-hidden strokeWidth={2} />
          <span>{resumeLoading ? tNew("loadDraft") : tCommon("loading")}</span>
        </div>
      ) : null}

      {!resumeLoading && sessionHydrated ? <BaWizardStepper steps={steps} current={step} /> : null}

      {step === 1 && sessionHydrated && !resumeLoading && (
        <section className="figma-wizard-step-card">
          <header className="figma-wizard-step-card__head">
            <h2 className="figma-wizard-step-card__title">{tNew("lookupTitle")}</h2>
          </header>
          <div className="figma-wizard-step-card__body">
            <div className="figma-wizard-lookup-row">
              <input
                id="wizard-household-search"
                className="figma-wizard-lookup-row__input figma-hub__field-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tNew("lookupPlaceholder")}
                onKeyDown={(e) => e.key === "Enter" && !lookupLoading && void onLookup()}
                aria-label={tNew("lookupPlaceholder")}
                aria-busy={lookupLoading}
                disabled={lookupLoading}
              />
              <button
                type="button"
                className="figma-wizard-lookup-row__btn"
                onClick={() => void onLookup()}
                disabled={lookupLoading}
                aria-busy={lookupLoading}
              >
                {lookupLoading ? tCommon("loading") : tCommon("search")}
              </button>
            </div>
            {lookupError ? <StatusBanner tone="danger">{lookupError}</StatusBanner> : null}
            {household?.eligibility.applicationRejected ? (
              <StatusBanner tone="danger">{tNew("applicationRejected")}</StatusBanner>
            ) : null}
          </div>
        </section>
      )}

      {lookupLoading ? (
        <div
          className="figma-wizard-lookup-loader"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <Loader2 className="figma-wizard-lookup-loader__icon" aria-hidden strokeWidth={2} />
          <span>{tNew("lookupSearching")}</span>
        </div>
      ) : null}

      {step1Success && household ? <HouseholdLookupSuccess result={household} /> : null}

      {step1Success ? (
        <WizardStepActionBar
          listHref={listHref}
          onCancelRequest={() => setCancelOpen(true)}
          onSaveDraft={() => void saveDraft()}
          onContinue={() => {
            void (async () => {
              const ok = await ensureDraftAllocated();
              if (!ok) return;
              const hasProgress = step2Form.changes.some((c) => c.requestType);
              if (!hasProgress) {
                setStep2Form(initialStep2FormState());
              }
              setStep(2);
            })();
          }}
          showFab
        />
      ) : null}

      {step === 2 && household && canStartNewRequest(household) && !resumeLoading ? (
        <>
          <WizardStep2RequestedChanges
            household={household}
            form={step2Form}
            onFormChange={(patch) => setStep2Form((prev) => ({ ...prev, ...patch }))}
          />
          <WizardStepActionBar
            variant="step2"
            listHref={listHref}
            onCancelRequest={() => setCancelOpen(true)}
            onPrevious={() => setStep(1)}
            onSaveDraft={() => void saveDraft()}
            onContinue={() => setStep(3)}
            continueDisabled={!isStep2Valid(step2Form)}
            showFab
          />
        </>
      ) : null}

      {step === 3 && household && canStartNewRequest(household) && !resumeLoading ? (
        <>
          <WizardStep3Review household={household} step2Form={step2Form} error={error} />
          <WizardStepActionBar
            variant="step3"
            listHref={listHref}
            onCancelRequest={() => setCancelOpen(true)}
            onPrevious={() => setStep(2)}
            onSaveDraft={() => void saveDraft()}
            onSubmit={() => (cmNoDirectSectionHead ? setDraftOnlyOpen(true) : setSubmitOpen(true))}
            submitDisabled={submitBusy}
            showFab
          />
        </>
      ) : null}

      <WizardCancelRequestSheet
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => void confirmCancelRequest()}
        confirming={cancelBusy}
      />

      <WizardSubmitRequestSheet
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onConfirm={() => void confirmSubmit()}
        confirming={submitBusy}
      />

      <WizardDraftOnlySheet
        open={draftOnlyOpen}
        onClose={() => setDraftOnlyOpen(false)}
        onConfirmDraft={() => void confirmDraftOnlySave()}
        confirming={draftSaving}
      />
    </div>
  );

  async function onLookup() {
    if (!search.trim() || lookupLoading) return;
    setLookupLoading(true);
    setLookupError(null);
    setHousehold(null);
    setLookupSettled(false);
    try {
      const result = await householdService.search(search.trim());
      setHousehold(result);
      setSearch(result.household.sspNumber);
      setLookupSettled(true);
    } catch {
      setHousehold(null);
      setLookupSettled(false);
      setLookupError(tNew("notFound"));
    } finally {
      setLookupLoading(false);
    }
  }

  /** Allocate server request number (RCOC-YYYY-MM-DD-###) once household is confirmed. */
  async function ensureDraftAllocated(): Promise<boolean> {
    if (!household || savedDraft) return true;
    if (draftSaving) return false;
    setDraftSaving(true);
    setError(null);
    try {
      const draft = await rcocService.create({
        householdId: household.household._id,
        wizardStep: 1,
        wizardState: { search: household.household.sspNumber },
      });
      const requestNumber = displayRequestNumber(draft);
      setSavedDraft({ id: draft._id, requestNumber });
      if (resumeDraftId !== draft._id) {
        router.replace(`/${locale}/ba/requests/new?draftId=${draft._id}`);
      }
      return true;
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tNew("saveDraftFailed"));
      return false;
    } finally {
      setDraftSaving(false);
    }
  }

  async function saveDraft() {
    if (!household || draftSaving) return;
    setDraftSaving(true);
    setError(null);
    try {
      if (!(await ensureDraftAllocated())) return;
      const body = buildPayload(household);
      const draft = await rcocService.update(savedDraft!.id, body);
      const requestNumber = displayRequestNumber(draft);
      setSavedDraft({ id: draft._id, requestNumber });
      setShowDraftSavedBanner(true);
      setStep2Form((prev) => normalizeStep2FormState(prev));
      if (resumeDraftId !== draft._id) {
        router.replace(`/${locale}/ba/requests/new?draftId=${draft._id}`);
      }
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tNew("saveDraftFailed"));
    } finally {
      setDraftSaving(false);
    }
  }

  async function confirmCancelRequest() {
    setCancelBusy(true);
    try {
      if (savedDraft?.id) {
        await rcocService.cancel(savedDraft.id);
      }
      clearWizardSession();
      setCancelOpen(false);
      router.push(listHref);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tNew("cancelFailed"));
      setCancelOpen(false);
    } finally {
      setCancelBusy(false);
    }
  }

  async function confirmDraftOnlySave() {
    if (!household || draftSaving) return;
    await saveDraft();
    setDraftOnlyOpen(false);
  }

  async function confirmSubmit() {
    if (!household || submitBusy) return;
    setSubmitBusy(true);
    setError(null);
    try {
      if (!(await ensureDraftAllocated())) return;
      const body = buildPayload(household);
      const draft = await rcocService.update(savedDraft!.id, body);
      await rcocService.submit(draft._id);
      clearWizardSession();
      setSubmitOpen(false);
      router.push(`/${locale}/ba/requests/${draft._id}`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? tNew("submitFailed"));
      setSubmitOpen(false);
    } finally {
      setSubmitBusy(false);
    }
  }

  function buildPayload(result: HouseholdSearchResult) {
    const primaryChange =
      step2Form.changes.find((c) => c.requestType === "REPLACE_HOH") ?? step2Form.changes[0];
    const currentHoh =
      result.household.members.find((m) => m.isHeadOfHousehold) ?? result.household.members[0];
    const newHoh = result.household.members.find(
      (m) => normalizeEid(m.emiratesId) === normalizeEid(primaryChange?.newHoHEmiratesId ?? "")
    );
    const changeJustification = primaryChange?.changeJustification.trim() || justification;

    const payload: Record<string, unknown> = {
      householdId: result.household._id,
      wizardStep: step,
      wizardState: {
        search: result.household.sspNumber,
        step2Form: normalizeStep2FormState(step2Form),
        justification,
      },
      justification: changeJustification,
    };

    if (primaryChange?.requestType) {
      payload.requestType = primaryChange.requestType;
    }

    if (
      primaryChange?.requestType === "ADDITIONAL_INCOME" ||
      primaryChange?.requestType === "EMPOWERED" ||
      primaryChange?.requestType === "INCORRECT_DETAILS" ||
      primaryChange?.requestType === "OTHER"
    ) {
      const beneficiary = result.household.members.find(
        (m) =>
          normalizeEid(m.emiratesId) === normalizeEid(primaryChange.beneficiaryEmiratesId ?? "")
      );
      if (beneficiary && normalizeEid(beneficiary.emiratesId).length === 15) {
        payload.beneficiaries = [
          {
            memberEmiratesId: beneficiary.emiratesId,
            memberName: beneficiary.fullName,
            changeNotes: primaryChange.changeNotes.trim() || undefined,
          },
        ];
      }
      if (primaryChange.requestType === "EMPOWERED") {
        payload.empowerment = {
          memberEmiratesId: beneficiary?.emiratesId,
          memberName: beneficiary?.fullName,
          empoweringEntity: primaryChange.empowermentEmployer.trim() || undefined,
          empowermentType: primaryChange.empowermentJobType || undefined,
          programName: primaryChange.empowermentSector || undefined,
          referenceNumber: primaryChange.empowermentJobTitle.trim() || undefined,
          startDate: primaryChange.empowermentWorkDate || undefined,
          notes: primaryChange.changeNotes.trim() || undefined,
        };
      }
    } else {
      const memberEid = newHoh?.emiratesId ?? currentHoh?.emiratesId;
      const memberName = newHoh?.fullName ?? currentHoh?.fullName;
      if (memberEid && normalizeEid(memberEid).length === 15) {
        payload.beneficiaries = [
          {
            memberEmiratesId: memberEid,
            memberName: memberName ?? "",
            changeNotes: primaryChange?.changeNotes.trim() || undefined,
          },
        ];
      }
    }

    if (
      primaryChange?.requestType === "REPLACE_HOH" &&
      newHoh &&
      currentHoh &&
      primaryChange.hohReason &&
      normalizeEid(newHoh.emiratesId).length === 15 &&
      normalizeEid(currentHoh.emiratesId).length === 15
    ) {
      payload.hohReplacement = {
        currentHoHEmiratesId: currentHoh.emiratesId,
        currentHoHName: currentHoh.fullName,
        reason: primaryChange.hohReason,
        newHoHEmiratesId: newHoh.emiratesId,
        newHoHName: newHoh.fullName,
      };
    }

    return payload;
  }
}
