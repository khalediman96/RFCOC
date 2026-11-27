"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { PortalPageHead } from "@/components/layout/PortalPageHead";
import { OpenCocDetailView } from "@/components/coc/OpenCocDetailView";
import { useOpenCocDetail } from "@/hooks/useOpenCocDetail";
import { useAuth } from "@/hooks/useAuth";

export default function OpenCocDetailPage() {
  const params = useParams<{ cocNumber: string }>();
  const cocNumber = decodeURIComponent(params.cocNumber ?? "");
  const locale = useLocale();
  const t = useTranslations("openCocDetail");
  const tCommon = useTranslations("common");
  const { user } = useAuth();
  const { data, isLoading, isError } = useOpenCocDetail(cocNumber);

  const backHref =
    user?.sector === "AP" || user?.role?.startsWith("AP")
      ? `/${locale}/applications/requests`
      : `/${locale}/ba/requests`;

  if (isLoading) {
    return (
      <>
        <PortalPageHead
          homeHref={`/${locale}`}
          parentBreadcrumb={{ label: t("breadcrumb"), href: backHref }}
          breadcrumb="…"
          title="…"
          backHref={backHref}
        />
        <p className="figma-open-coc-page text-muted">{tCommon("loading")}</p>
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <PortalPageHead
          homeHref={`/${locale}`}
          parentBreadcrumb={{ label: t("breadcrumb"), href: backHref }}
          breadcrumb={cocNumber || "…"}
          title={t("notFoundTitle")}
          subtitle={t("notFoundSubtitle")}
          backHref={backHref}
        />
        <p className="figma-open-coc-page text-muted">{t("notFoundBody")}</p>
      </>
    );
  }

  return <OpenCocDetailView detail={data} backHref={backHref} />;
}