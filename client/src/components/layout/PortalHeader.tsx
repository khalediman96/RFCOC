"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";
import { NotificationBell } from "./NotificationBell";
import { ADSSA_LOGO, ADSSA_LOGO_ALT } from "@/lib/brand";

export function PortalHeader() {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const { user } = useAuth();
  const otherLocale = locale === "en" ? "ar" : "en";
  const switchedPath = pathname.replace(`/${locale}`, `/${otherLocale}`);

  return (
    <header className="border-b border-line bg-panel">
      <div className="dashboard-shell">
        <div className="dashboard-inner flex min-h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/${locale}`}>
              <Image
                src={ADSSA_LOGO}
                alt={ADSSA_LOGO_ALT}
                width={140}
                height={46}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <span className="hidden text-sm font-semibold text-brown sm:inline">
              {user?.sector === "BA" ? "Beneficiary Affairs" : "Applications"}
            </span>
            {user && (
              <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-medium text-earth">
                {user.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Link href={switchedPath}>
              <Button
                variant="outline"
                size="sm"
                className="rounded-[30px] border-primary text-primary hover:bg-primary/10"
              >
                {t("language")}: {otherLocale.toUpperCase()}
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="text-earth"
              onClick={async () => {
                await authService.logout();
                window.location.href = `/${locale}`;
              }}
            >
              {t("logout")}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}