"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardTitle } from "@/components/ui/card";
import { rcocService } from "@/services/rcoc.service";
import { StatusBanner } from "@/components/layout/StatusBanner";

export function ReportingMatrixCard() {
  const t = useTranslations("ba");
  const locale = useLocale();
  const { data = [] } = useQuery({
    queryKey: ["reporting-matrix"],
    queryFn: () => rcocService.reportingMatrix(),
  });
  const noHead = data.filter((r: { directSectionHeadId: string | null }) => !r.directSectionHeadId);

  return (
    <Card>
      <CardTitle>{t("reportingMatrix")}</CardTitle>
      <div className="mt-3 space-y-2 text-sm">
        {data.slice(0, 4).map((row: { caseManagerId: string; caseManagerName: string; directSectionHeadName: string | null }) => (
          <p key={row.caseManagerId}>
            {row.caseManagerName} → {row.directSectionHeadName ?? "No Section Head"}
          </p>
        ))}
      </div>
      {noHead.length > 0 && (
        <StatusBanner tone="warning" className="mt-3">
          {noHead.length} Case Manager(s) without Section Head
        </StatusBanner>
      )}
      <Link className="mt-3 inline-block text-sm text-primary hover:underline" href={`/${locale}/ba/reporting-matrix`}>
        {t("reportingMatrix")}
      </Link>
    </Card>
  );
}