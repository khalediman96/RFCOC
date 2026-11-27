import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AppProviders } from "@/components/providers/AppProviders";
import { LocaleHtmlAttributes } from "@/components/layout/LocaleHtmlAttributes";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "en" | "ar")) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  const isArabic = locale === "ar";

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <LocaleHtmlAttributes />
      <div
        id="app-root"
        className={isArabic ? "app-locale-ar" : "app-locale-en"}
        dir={isArabic ? "rtl" : "ltr"}
        lang={locale}
      >
        <AppProviders>{children}</AppProviders>
      </div>
    </NextIntlClientProvider>
  );
}