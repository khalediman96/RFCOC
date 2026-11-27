"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { FamilyMember } from "@/types/household.types";
import { formatEmiratesId } from "@/lib/formatters";
import {
  memberAvatarSrc,
  memberGender,
  memberRelationshipDisplay,
  type RelationshipLabels,
} from "@/lib/memberGender";
import { cn } from "@/lib/utils";

export function WizardHohInfoCard({
  title,
  member,
  mode,
  allMembers,
  relLabels,
  hasError = false,
}: {
  title: string;
  member?: FamilyMember;
  mode: "current" | "new";
  allMembers: FamilyMember[];
  relLabels: RelationshipLabels;
  hasError?: boolean;
}) {
  const t = useTranslations("wizard.step2Change");
  const showPlaceholder = mode === "new" && !member;
  const name = showPlaceholder ? t("newHohNamePlaceholder") : (member?.fullName ?? "");
  const eid = member?.emiratesId
    ? formatEmiratesId(member.emiratesId)
    : showPlaceholder
      ? "784-XXXX-XXXXXXX-X"
      : "";

  const relationLabel = mode === "current" ? t("roleLabel") : t("relationLabel");
  const relationValue =
    mode === "current"
      ? t("hohRoleValue")
      : member
        ? memberRelationshipDisplay(member, relLabels, allMembers)
        : t("emptyValue");

  const genderValue =
    member && !showPlaceholder
      ? memberGender(member, allMembers) === "female"
        ? t("genderFemale")
        : t("genderMale")
      : t("emptyValue");

  const avatarSrc = memberAvatarSrc(member, {
    unassigned: showPlaceholder,
    allMembers,
  });
  const avatarKey = member?.emiratesId ?? "unknown";

  return (
    <div className="figma-wizard-hoh-card">
      <h3 className="figma-wizard-hoh-card__title">{title}</h3>
      <div
        className={cn(
          "figma-wizard-hoh-card__shell",
          hasError && mode === "new" && "figma-wizard-hoh-card__shell--error"
        )}
      >
        <div className="figma-wizard-hoh-card__head">
          <Image
            key={avatarKey}
            src={avatarSrc}
            alt=""
            width={40}
            height={40}
            unoptimized
            className="figma-wizard-hoh-card__avatar"
          />
          <div className="figma-wizard-hoh-card__identity">
            <p className="figma-wizard-hoh-card__name">{name}</p>
            {eid ? <p className="figma-wizard-hoh-card__eid">{eid}</p> : null}
          </div>
        </div>
        <dl className="figma-wizard-hoh-card__meta">
          <div className="figma-wizard-hoh-card__meta-row">
            <dt>{relationLabel}</dt>
            <dd>{relationValue}</dd>
          </div>
          <div className="figma-wizard-hoh-card__meta-row">
            <dt>{t("nationalityLabel")}</dt>
            <dd>{member && !showPlaceholder ? t("nationalityUae") : t("emptyValue")}</dd>
          </div>
          <div className="figma-wizard-hoh-card__meta-row">
            <dt>{t("genderLabel")}</dt>
            <dd>{genderValue}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}