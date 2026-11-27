"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  AP_SECTION_HEAD_COMMENT_MAX,
  type ApDecisionChoice,
} from "@/components/requests/detail/useApSectionHeadDecision";

export function ApSectionHeadDecisionCard({
  choice,
  onChoiceChange,
  comment,
  onCommentChange,
  needsComment,
  error,
  mode,
}: {
  choice: ApDecisionChoice;
  onChoiceChange: (value: ApDecisionChoice) => void;
  comment: string;
  onCommentChange: (value: string) => void;
  needsComment: boolean;
  error: string | null;
  mode: "decide" | "forceRelease";
}) {
  const t = useTranslations("decisions.apSh");

  if (mode === "forceRelease") {
    return (
      <section
        id="ap-section-head-decision"
        className="figma-rcoc-ba-decision-card"
        aria-labelledby="ap-sh-decision-title"
      >
        <header className="figma-rcoc-ba-decision-card__head">
          <h2 id="ap-sh-decision-title" className="figma-rcoc-ba-decision-card__title">
            {t("forceReleaseTitle")}
          </h2>
          <p className="figma-rcoc-ba-decision-card__hint">{t("forceReleaseHint")}</p>
        </header>
        <div className="figma-rcoc-ba-decision-card__comment">
          <label className="figma-rcoc-ba-decision-card__comment-label" htmlFor="ap-sh-force-comment">
            {t("commentLabel")}
            <span className="figma-rcoc-ba-decision-card__required" aria-hidden>
              *
            </span>
          </label>
          <textarea
            id="ap-sh-force-comment"
            className="figma-rcoc-ba-decision-card__textarea"
            value={comment}
            maxLength={AP_SECTION_HEAD_COMMENT_MAX}
            placeholder={t("commentPlaceholder")}
            onChange={(e) => onCommentChange(e.target.value)}
            rows={5}
          />
          <p className="figma-rcoc-ba-decision-card__counter">
            {t("characters", { count: comment.length, max: AP_SECTION_HEAD_COMMENT_MAX })}
          </p>
        </div>
        {error ? <p className="figma-rcoc-ba-decision-card__error">{error}</p> : null}
      </section>
    );
  }

  return (
    <section
      id="ap-section-head-decision"
      className="figma-rcoc-ba-decision-card"
      aria-labelledby="ap-sh-decision-title"
    >
      <header className="figma-rcoc-ba-decision-card__head">
        <h2 id="ap-sh-decision-title" className="figma-rcoc-ba-decision-card__title">
          {t("title")}
        </h2>
        <p className="figma-rcoc-ba-decision-card__hint">{t("hint")}</p>
      </header>

      <div className="figma-rcoc-ba-decision-card__options" role="radiogroup" aria-label={t("title")}>
        <DecisionOption
          name="ap-sh-decision"
          value="approve"
          checked={choice === "approve"}
          onChange={() => onChoiceChange("approve")}
          label={t("approve.label")}
          description={t("approve.description")}
        />
        <DecisionOption
          name="ap-sh-decision"
          value="reject"
          checked={choice === "reject"}
          onChange={() => onChoiceChange("reject")}
          label={t("reject.label")}
          description={t("reject.description")}
        />
      </div>

      {needsComment ? (
        <div className="figma-rcoc-ba-decision-card__comment">
          <label className="figma-rcoc-ba-decision-card__comment-label" htmlFor="ap-sh-decision-comment">
            {t("commentLabel")}
            <span className="figma-rcoc-ba-decision-card__required" aria-hidden>
              *
            </span>
          </label>
          <textarea
            id="ap-sh-decision-comment"
            className="figma-rcoc-ba-decision-card__textarea"
            value={comment}
            maxLength={AP_SECTION_HEAD_COMMENT_MAX}
            placeholder={t("commentPlaceholder")}
            onChange={(e) => onCommentChange(e.target.value)}
            rows={5}
          />
          <p className="figma-rcoc-ba-decision-card__counter">
            {t("characters", { count: comment.length, max: AP_SECTION_HEAD_COMMENT_MAX })}
          </p>
        </div>
      ) : null}

      {error ? <p className="figma-rcoc-ba-decision-card__error">{error}</p> : null}
    </section>
  );
}

function DecisionOption({
  name,
  value,
  checked,
  onChange,
  label,
  description,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <label
      className={cn(
        "figma-rcoc-ba-decision-option",
        checked && "figma-rcoc-ba-decision-option--selected"
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="figma-rcoc-ba-decision-option__input"
      />
      <span className="figma-rcoc-ba-decision-option__control" aria-hidden />
      <span className="figma-rcoc-ba-decision-option__text">
        <span className="figma-rcoc-ba-decision-option__label">{label}</span>
        <span className="figma-rcoc-ba-decision-option__description">{description}</span>
      </span>
    </label>
  );
}