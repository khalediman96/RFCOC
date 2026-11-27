"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";

export function LocaleHtmlAttributes() {
  const locale = useLocale();

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === "ar" ? "rtl" : "ltr";
    html.dataset.locale = locale;
    html.style.setProperty(
      "--font-ui",
      locale === "ar" ? "var(--font-ui-ar)" : "var(--font-ui-en)"
    );
  }, [locale]);

  return null;
}