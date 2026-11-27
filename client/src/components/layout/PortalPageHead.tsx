"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { RcocOutcomeViewKey } from "@/lib/rcocOutcomeView";
import type { OutcomeAlertKind } from "@/lib/rcocRequestReviewLayout";
import type { WaitingOpenCocAlertData } from "@/lib/waitingOpenCocAlert";
import type { MergedOpenCocAlertData } from "@/lib/mergedOpenCocAlert";

export type PortalPageHeadData = {
  homeHref: string;
  breadcrumb: string;
  title: string;
  subtitle?: string;
  parentBreadcrumb?: { label: string; href: string };
  backHref?: string;
  /** Green “household found” toast (Figma 31:5375), shown below title/subtitle in the header band */
  householdFoundBanner?: boolean;
  /** Grey draft-saved toast with request ID below page title */
  draftSavedRequestNumber?: string | null;
  /** Figma request review — status chip beside title */
  statusChipLabel?: string | null;
  statusChipClassName?: string | null;
  /** Orange matrix / outcome alert below subtitle (plain text) */
  outcomeAlertMessage?: string | null;
  /** Rich pending-BA matrix banner; rendered in the alert band when set */
  outcomeAlert?: OutcomeAlertKind;
  /** Hero-style banner for non-pending / non-returned outcome views */
  outcomeViewKey?: RcocOutcomeViewKey;
  outcomeAlertBandClass?: string | null;
  /** Rejection reason shown in the rejected alert (trail comment). */
  outcomeAlertDetail?: string | null;
  waitingOpenCocAlert?: WaitingOpenCocAlertData | null;
  mergedOpenCocAlert?: MergedOpenCocAlertData | null;
  pendingBaSectionHeadName?: string | null;
  /** BA SH viewing CM-submitted pending request — show “Go to decision” in matrix banner */
  pendingBaShowGoToDecision?: boolean;
};

const PortalPageHeadContext = createContext<{
  data: PortalPageHeadData | null;
  setData: (data: PortalPageHeadData | null) => void;
} | null>(null);

export function PortalPageHeadProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortalPageHeadData | null>(null);
  const value = useMemo(() => ({ data, setData }), [data]);
  return (
    <PortalPageHeadContext.Provider value={value}>{children}</PortalPageHeadContext.Provider>
  );
}

export function usePortalPageHeadState() {
  const ctx = useContext(PortalPageHeadContext);
  if (!ctx) throw new Error("PortalPageHeadProvider required");
  return ctx.data;
}

/** Registers page title, breadcrumb, and subtitle into the portal header (Figma layout). */
export function PortalPageHead(props: PortalPageHeadData) {
  const ctx = useContext(PortalPageHeadContext);
  if (!ctx) return null;
  const { setData } = ctx;

  useLayoutEffect(() => {
    setData(props);
    return () => setData(null);
  }, [
    props.homeHref,
    props.breadcrumb,
    props.title,
    props.subtitle,
    props.parentBreadcrumb?.label,
    props.parentBreadcrumb?.href,
    props.backHref,
    props.householdFoundBanner,
    props.draftSavedRequestNumber,
    props.statusChipLabel,
    props.statusChipClassName,
    props.outcomeAlertMessage,
    props.outcomeAlert,
    props.outcomeViewKey,
    props.outcomeAlertBandClass,
    props.outcomeAlertDetail,
    props.waitingOpenCocAlert,
    props.mergedOpenCocAlert,
    props.pendingBaSectionHeadName,
    props.pendingBaShowGoToDecision,
    setData,
  ]);

  return null;
}