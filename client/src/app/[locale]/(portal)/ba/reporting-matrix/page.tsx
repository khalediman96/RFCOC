"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { rcocService } from "@/services/rcoc.service";
import { Card, CardTitle } from "@/components/ui/card";

export default function ReportingMatrixPage() {
  const t = useTranslations("ba");
  const { data = [] } = useQuery({
    queryKey: ["reporting-matrix"],
    queryFn: () => rcocService.reportingMatrix(),
  });
  return (
    <div className="dashboard-inner space-y-4">
      <h1 className="text-2xl font-semibold text-primary-dark">{t("reportingMatrix")}</h1>
      <Card>
        <CardTitle>CM → Section Head</CardTitle>
        <ul className="mt-3 space-y-2 text-sm">
          {data.map((row: { caseManagerName: string; directSectionHeadName: string | null }) => (
            <li key={row.caseManagerName}>
              {row.caseManagerName} → {row.directSectionHeadName ?? "No Section Head"}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}