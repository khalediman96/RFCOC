"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { rcocService } from "@/services/rcoc.service";

export const BA_SECTION_HEAD_COMMENT_MAX = 1000;

export type BaDecisionChoice = "approve" | "reject" | "return" | null;

export function useBaSectionHeadDecision(
  requestId: string | null,
  onComplete?: () => void
) {
  const t = useTranslations("decisions.baSh");
  const [choice, setChoice] = useState<BaDecisionChoice>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsComment = choice === "reject" || choice === "return";
  const canSubmit = Boolean(
    requestId &&
      (choice === "approve" ||
        (needsComment &&
          comment.trim().length > 0 &&
          comment.length <= BA_SECTION_HEAD_COMMENT_MAX))
  );

  const submit = useCallback(async () => {
    if (!requestId || !choice || !canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      if (choice === "approve") {
        await rcocService.baApprove(requestId);
      } else if (choice === "return") {
        await rcocService.baReturn(requestId, comment.trim());
      } else {
        await rcocService.baReject(requestId, comment.trim());
      }
      onComplete?.();
    } catch {
      setError(t("submitError"));
    } finally {
      setSubmitting(false);
    }
  }, [requestId, choice, canSubmit, comment, onComplete, t]);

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
  };
}