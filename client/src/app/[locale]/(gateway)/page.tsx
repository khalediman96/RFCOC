import { SectorSection } from "@/components/gateway/SectorSection";
import { RoleGatewayCard } from "@/components/gateway/RoleGatewayCard";
import { GatewayShell } from "@/components/gateway/GatewayShell";
import { GatewayFlowPath } from "@/components/gateway/GatewayFlowPath";
import { getTranslations } from "next-intl/server";
import type { GatewayPersona } from "@/types/auth.types";
import {
  AP_PERSONA_ORDER,
  BA_PERSONA_ORDER,
  isGatewayVisiblePersona,
  sortPersonas,
} from "@/lib/gatewayRoleOrder";

async function loadPersonas(): Promise<GatewayPersona[]> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  const res = await fetch(`${base}/api/v1/auth/personas`, { cache: "no-store" });
  if (!res.ok) return [];
  const json = (await res.json()) as { data: GatewayPersona[] };
  return json.data.filter((p) => isGatewayVisiblePersona(p.personaId));
}

export default async function GatewayPage() {
  const t = await getTranslations("gateway");
  const personas = await loadPersonas();
  const ba = sortPersonas(
    personas.filter((p) => p.sector === "BA"),
    BA_PERSONA_ORDER
  );
  const ap = sortPersonas(
    personas.filter((p) => p.sector === "AP"),
    AP_PERSONA_ORDER
  );

  return (
    <GatewayShell>
      <header className="gateway-home__intro">
        <h1 className="figma-hub__page-title">{t("title")}</h1>
      </header>

      <GatewayFlowPath />

      <div className="gateway-home__sectors">
        <SectorSection title={t("baSector")}>
          {ba.map((p) => (
            <RoleGatewayCard key={p.personaId} persona={p} />
          ))}
        </SectorSection>
        <SectorSection title={t("apSector")}>
          {ap.map((p) => (
            <RoleGatewayCard key={p.personaId} persona={p} />
          ))}
        </SectorSection>
      </div>
    </GatewayShell>
  );
}
