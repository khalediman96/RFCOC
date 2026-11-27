"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

export function HubListEmptyState({ filtered }: { filtered?: boolean }) {
  const t = useTranslations("ba.listEmpty");

  return (
    <div className="figma-hub__list-empty" role="status" aria-label={t("title")}>
      <div className="figma-hub__list-empty-icon-wrap" aria-hidden>
        <Image
          src="/Unknown.svg"
          alt=""
          width={69}
          height={69}
          className="figma-hub__list-empty-icon"
        />
      </div>
      <p className="figma-hub__list-empty-title">{t("title")}</p>
      <p className="figma-hub__list-empty-hint">
        {filtered ? t("filteredHint") : t("unfilteredHint")}
      </p>
    </div>
  );
}