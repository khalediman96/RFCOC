import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ADSSA_LOGO, ADSSA_LOGO_ALT } from "@/lib/brand";

export async function GatewayShell({ children }: { children: React.ReactNode }) {
  const tPortal = await getTranslations("portal");

  return (
    <div className="app-shell figma-hub gateway-home">
      <header className="gateway-home__header">
        <div className="figma-hub__portal-menu dashboard-shell">
          <div className="dashboard-inner flex min-h-[44px] items-center gap-1 py-1">
            <span className="figma-hub__portal-tab is-active">{tPortal("portalName")}</span>
            <span className="figma-hub__portal-tab opacity-70">{tPortal("tammReference")}</span>
          </div>
        </div>
        <div className="dashboard-shell border-b border-line bg-panel">
          <div className="figma-hub__brand-row dashboard-inner !px-0 !pb-0">
            <Image
              src={ADSSA_LOGO}
              alt={ADSSA_LOGO_ALT}
              width={180}
              height={72}
              priority
              className="h-auto w-[180px] max-w-full object-contain"
            />
          </div>
        </div>
      </header>
      <main className="dashboard-shell gateway-home__main">
        <div className="dashboard-inner figma-hub__workspace">{children}</div>
      </main>
      <footer className="dashboard-shell portal-footer bg-panel">
        <div className="dashboard-inner !px-0">{tPortal("footer")}</div>
      </footer>
    </div>
  );
}