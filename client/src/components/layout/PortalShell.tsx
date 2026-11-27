"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { ADSSA_LOGO, ADSSA_LOGO_ALT } from "@/lib/brand";
import { useAuth } from "@/hooks/useAuth";
import { NotificationBell } from "./NotificationBell";
import { authService } from "@/services/auth.service";
import { usePortalPageHeadState } from "./PortalPageHead";
import { PortalPageHeadView } from "./PortalPageHeadView";
import { PortalFooter } from "./PortalFooter";
import { cn } from "@/lib/utils";

const CM_PORTAL_TABS = [
  "socialSupport",
  "familyGrowth",
  "legalCases",
  "beneficiaryAffairs",
  "debtRecovery",
  "followUp",
] as const;

export function PortalShell({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("portal");
  const tCommon = useTranslations("common");
  const { user } = useAuth();
  const pageHead = usePortalPageHeadState();
  const isBa = user?.sector === "BA" || pathname.includes("/ba/");
  const isCaseManager = user?.role === "CASE_MANAGER" && isBa;
  const useSsaHeader = isCaseManager || user?.role === "BA_SECTION_HEAD";
  const requestsHref = isBa
    ? `/${locale}/ba/requests`
    : `/${locale}/applications/requests`;

  const secondMenu = (
    <nav
      className={cn(
        "figma-hub__second-menu",
        !useSsaHeader && "dashboard-shell",
        useSsaHeader && "figma-hub__second-menu--fullbleed figma-hub__second-menu--sticky"
      )}
      aria-label="Section navigation"
    >
      <div className="figma-hub__second-menu__bar dashboard-shell">
        <div
          className={cn(
            "figma-hub__second-menu-inner",
            useSsaHeader ? "figma-hub__second-menu-inner--ssa" : "dashboard-inner !px-0"
          )}
        >
          {useSsaHeader ? (
            <>
              <span className="figma-hub__second-menu-item is-disabled">
                <span className="figma-hub__second-menu-item__label">
                  {t("subNav.socialCases")}
                </span>
              </span>
              <span className="figma-hub__second-menu-item is-disabled">
                <span className="figma-hub__second-menu-item__label">
                  {t("subNav.employmentVerification")}
                </span>
              </span>
              <Link
                href={requestsHref}
                className={cn(
                  "figma-hub__second-menu-item",
                  pathname.includes("/requests") && "is-active"
                )}
              >
                <span className="figma-hub__second-menu-item__label">
                  {t("subNav.requestsForCoc")}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href={requestsHref}
                className={cn(
                  "figma-hub__second-menu-item",
                  pathname.includes("/requests") &&
                    !pathname.includes("/requests/new") &&
                    "is-active"
                )}
              >
                <span className="figma-hub__second-menu-item__label">
                  {t("navRequests")}
                </span>
              </Link>
              {user?.permissions.includes("RCOC.Create") && isBa && (
                <Link
                  href={`/${locale}/ba/requests/new`}
                  className={cn(
                    "figma-hub__second-menu-item",
                    pathname.includes("/requests/new") && "is-active"
                  )}
                >
                  <span className="figma-hub__second-menu-item__label">
                    {t("navNewRequest")}
                  </span>
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );

  const initials = user?.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);

  return (
    <div className={cn("app-shell figma-hub", useSsaHeader && "figma-hub--ssa-header")}>
      <header
        className={cn("figma-hub__header", useSsaHeader && "figma-hub__header--ssa")}
      >
        <div className="figma-hub__header-top">
        <div className="figma-hub__portal-menu dashboard-shell">
          <div className="dashboard-inner figma-hub__portal-menu-inner">
            {useSsaHeader ? (
              CM_PORTAL_TABS.map((key) => (
                <span
                  key={key}
                  className={cn(
                    "figma-hub__portal-tab",
                    key === "beneficiaryAffairs" && "is-active",
                    key !== "beneficiaryAffairs" && "is-muted"
                  )}
                >
                  {t(`portalTabs.${key}`)}
                </span>
              ))
            ) : (
              <>
                <span className="figma-hub__portal-tab is-active">{t("portalName")}</span>
                <span className="figma-hub__portal-tab is-muted">{t("tammReference")}</span>
              </>
            )}
          </div>
        </div>

        <div className="dashboard-shell bg-panel">
          <div
            className={cn(
              "dashboard-inner",
              useSsaHeader ? "figma-hub__top-menu" : "figma-hub__brand-row !px-0"
            )}
          >
            <Link href={`/${locale}`} className="figma-hub__logo-link">
              <Image
                src={ADSSA_LOGO}
                alt={ADSSA_LOGO_ALT}
                width={180}
                height={72}
                className={cn(
                  "object-contain object-left",
                  useSsaHeader ? "h-[72px] w-auto max-w-[200px]" : "h-[58px] w-[180px]"
                )}
                priority
              />
            </Link>

            {useSsaHeader ? (
              <div className="figma-hub__header-actions">
                <NotificationBell />
                <button
                  type="button"
                  className="figma-hub__header-link hidden sm:inline"
                  onClick={async () => {
                    await authService.logout();
                    window.location.href = `/${locale}`;
                  }}
                >
                  {tCommon("logout")}
                </button>
                <button
                  type="button"
                  className="figma-hub__user-profile"
                  aria-label={user?.name}
                >
                  <span className="figma-hub__user-avatar">{initials}</span>
                  <ChevronDown className="size-4 text-brown" aria-hidden />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <NotificationBell />
                <button
                  type="button"
                  className="text-sm font-semibold text-earth"
                  onClick={async () => {
                    await authService.logout();
                    window.location.href = `/${locale}`;
                  }}
                >
                  {tCommon("logout")}
                </button>
                {user && (
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#efe7da] text-sm font-semibold text-earth">
                    {initials}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        </div>

        {!useSsaHeader ? secondMenu : null}
      </header>

      {useSsaHeader ? secondMenu : null}

      {useSsaHeader && pageHead ? (
        <div className="figma-hub__page-head-flow">
          <PortalPageHeadView data={pageHead} />
        </div>
      ) : null}

      <main
        className={cn(
          "dashboard-shell",
          useSsaHeader ? "figma-hub__main--rcoc pt-8 pb-8" : "pt-4 pb-12"
        )}
      >
        <div className="dashboard-inner figma-hub__workspace">{children}</div>
      </main>
      {useSsaHeader ? (
        <PortalFooter />
      ) : (
        <footer className="dashboard-shell portal-footer">
          <div className="dashboard-inner !px-0">{t("footer")}</div>
        </footer>
      )}
    </div>
  );
}