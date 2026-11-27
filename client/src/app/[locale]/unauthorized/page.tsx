import { getTranslations } from "next-intl/server";
import { StatusBanner } from "@/components/layout/StatusBanner";

export default async function UnauthorizedPage() {
  const t = await getTranslations("unauthorized");
  return (
    <main className="dashboard-shell py-16">
      <div className="dashboard-inner max-w-xl space-y-4">
        <h1 className="text-2xl font-semibold text-primary-dark">{t("title")}</h1>
        <StatusBanner tone="danger">{t("description")}</StatusBanner>
      </div>
    </main>
  );
}