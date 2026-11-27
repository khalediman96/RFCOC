"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";

export function HubStickyCreateBar({ href }: { href: string }) {
  const t = useTranslations("ba.cm");

  return (
    <div className="figma-hub__sticky-create figma-hub__sticky-create--bleed">
      <div className="figma-hub__sticky-create-inner dashboard-inner">
        <Link href={href} className="figma-hub__sticky-create-btn">
          {t("newRequestCta")}
        </Link>
        <span
          className="figma-hub__sticky-create-fab figma-hub__sticky-create-fab--decorative"
          aria-hidden
        >
          <Plus className="size-6" strokeWidth={2.25} />
        </span>
      </div>
    </div>
  );
}