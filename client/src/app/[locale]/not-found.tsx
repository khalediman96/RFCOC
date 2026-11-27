import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("unauthorized");
  return (
    <div className="dashboard-shell py-16 text-center">
      <div className="dashboard-inner">
        <h1 className="text-2xl font-semibold text-primary-dark">404</h1>
        <p className="text-muted">{t("description")}</p>
      </div>
    </div>
  );
}