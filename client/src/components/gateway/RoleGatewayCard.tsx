"use client";

import type { GatewayPersona } from "@/types/auth.types";
import { authService } from "@/services/auth.service";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { ArrowUpRight } from "lucide-react";

export function RoleGatewayCard({ persona }: { persona: GatewayPersona }) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("gateway");
  const [busy, setBusy] = useState(false);

  async function enterPortal() {
    if (busy) return;
    setBusy(true);
    try {
      await authService.gatewayLogin(persona.personaId);
      const target =
        persona.sector === "BA"
          ? `/${locale}/ba/requests`
          : `/${locale}/applications/requests`;
      router.push(target);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SpotlightCard
      role="button"
      tabIndex={busy ? -1 : 0}
      aria-label={`${persona.gatewayLabel} — ${persona.name}`}
      theme="light"
      spotlightColor="#bf8521"
      intensity={0.28}
      spotlightSize={280}
      softness={0.75}
      borderGlow={0.55}
      proximity={100}
      grain={0.08}
      className="gateway-role-card"
      onClick={() => void enterPortal()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          void enterPortal();
        }
      }}
      style={{
        padding: "1.25rem 1.35rem",
        borderRadius: 18,
        cursor: busy ? "wait" : "pointer",
        opacity: busy ? 0.85 : 1,
      }}
    >
      <div className="gateway-role-card__body">
        <div className="gateway-role-card__copy">
          <span className="gateway-role-card__label">{persona.gatewayLabel}</span>
          <span className="gateway-role-card__meta">{persona.name}</span>
          {persona.gatewayDescription ? (
            <span className="gateway-role-card__desc">{persona.gatewayDescription}</span>
          ) : null}
        </div>
        <span className="gateway-role-card__cta" aria-hidden>
          <span>{t("enterPortal")}</span>
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      </div>
    </SpotlightCard>
  );
}
