"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ADSSA_LOGO, ADSSA_LOGO_ALT } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function PortalFooter() {
  const t = useTranslations("portal");
  const locale = useLocale();
  const pathname = usePathname();
  const enPath = pathname.replace(`/${locale}`, "/en");
  const arPath = pathname.replace(`/${locale}`, "/ar");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = window.localStorage.getItem("rcoc-theme");
    if (stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  function onTheme(next: "light" | "dark") {
    setTheme(next);
    window.localStorage.setItem("rcoc-theme", next);
    document.documentElement.dataset.theme = next;
  }

  return (
    <footer className="portal-footer portal-footer--rich">
      <div className="dashboard-shell">
        <div className="dashboard-inner portal-footer__inner">
        <div className="portal-footer__brand">
          <Image
            src={ADSSA_LOGO}
            alt={ADSSA_LOGO_ALT}
            width={48}
            height={48}
            className="portal-footer__logo"
          />
          <p className="portal-footer__copy">
            {t("footerCopyright", { year: new Date().getFullYear() })}
          </p>
        </div>
        <div className="portal-footer__toggles">
          <div className="portal-footer__segmented" role="group" aria-label={t("languageToggle")}>
            <Link
              href={enPath}
              className={cn(
                "portal-footer__segment",
                locale === "en" && "is-active"
              )}
            >
              English
            </Link>
            <Link
              href={arPath}
              className={cn(
                "portal-footer__segment",
                locale === "ar" && "is-active"
              )}
            >
              العربية
            </Link>
          </div>
          <div className="portal-footer__segmented" role="group" aria-label={t("themeToggle")}>
            <button
              type="button"
              className={cn("portal-footer__segment", theme === "light" && "is-active")}
              onClick={() => onTheme("light")}
            >
              {t("themeLight")}
            </button>
            <button
              type="button"
              className={cn("portal-footer__segment", theme === "dark" && "is-active")}
              onClick={() => onTheme("dark")}
            >
              {t("themeDark")}
            </button>
          </div>
        </div>
        </div>
      </div>
    </footer>
  );
}