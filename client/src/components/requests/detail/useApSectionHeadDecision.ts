"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { rcocService } from "@/services/rcoc.service";

export const AP_SECTION_HEAD_COMMENT_MAX = 1000;

export type ApDecisionChoice = "approve" | "reject" | null;

export function useApSectionHeadDecision(
  requestId: string | null,
  onComplete?: () => void
) {
  const t = useTranslations("decisions.apSh");
  const [choice, setChoice] = useState<ApDecisionChoice>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsComment = choice === "reject";
  const canSubmit = Boolean(
    requestId &&
      (choice === "approve" ||
        (needsComment &&
          comment.trim().length > 0 &&
          comment.length <= AP_SECTION_HEAD_COMMENT_MAX))
  );

  const submit = useCallback(async () => {
    if (!requestId || !choice || !canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      if (choice === "approve") {
        await rcocService.apApprove(requestId, comment.trim() || undefined);
      } else {
        await rcocService.apReject(requestId, comment.trim());
      }
      onComplete?.();
    } catch {
      setError(t("submitError"));
    } finally {
      setSubmitting(false);
    }
  }, [requestId, choice, canSubmit, comment, onComplete, t]);

  const pick = useCallback(async () => {
    if (!requestId) return;
    setSubmitting(true);
    setError(null);
    try {
      await rcocService.apPick(requestId);
      onComplete?.();
    } catch {
      setError(t("pickError"));
    } finally {
      setSubmitting(false);
    }
  }, [requestId, onComplete, t]);

  const release = useCallback(async () => {
    if (!requestId) return;
    setSubmitting(true);
    setError(null);
    try {
      await rcocService.apRelease(requestId);
      onComplete?.();
    } catch {
      setError(t("releaseError"));
    } finally {
      setSubmitting(false);
    }
  }, [requestId, onComplete, t]);

  const forceRelease = useCallback(async () => {
    if (!requestId || !comment.trim()) {
      setError(t("commentRequired"));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await rcocService.apForceRelease(requestId, comment.trim());
      onComplete?.();
    } catch {
      setError(t("releaseError"));
    } finally {
      setSubmitting(false);
    }
  }, [requestId, comment, onComplete, t]);

  return {
    choice,
    setChoice,
    comment,
    setComment,
    needsComment,
    canSubmit,
    submitting,
    error,
    submit,
    pick,
    release,
    forceRelease,
  };
}