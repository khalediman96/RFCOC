"use client";

import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useRcocDetail } from "@/hooks/useRcocDetail";
import { rcocService } from "@/services/rcoc.service";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function EditBaRequestPage() {
  const { id } = useParams<{ id: string }>();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("common");
  const { data: rcoc, refetch } = useRcocDetail(id);
  const [justification, setJustification] = useState("");

  if (!rcoc) return <div className="dashboard-inner">{t("loading")}</div>;

  return (
    <div className="dashboard-inner max-w-2xl space-y-4">
      <Card className="space-y-3">
        <CardTitle>Edit / resubmit</CardTitle>
        <textarea
          className="min-h-24 w-full rounded-md border border-border p-3"
          defaultValue={rcoc.justification}
          onChange={(e) => setJustification(e.target.value)}
        />
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              rcocService.update(id, { justification: justification || rcoc.justification }).then(() => refetch())
            }
          >
            {t("saveDraft")}
          </Button>
          <Button
            onClick={() =>
              rcocService
                .update(id, { justification: justification || rcoc.justification })
                .then(() =>
                  rcoc.status === "RETURNED_TO_CM"
                    ? rcocService.resubmit(id)
                    : rcocService.submit(id)
                )
                .then(() => router.push(`/${locale}/ba/requests/${id}`))
            }
          >
            {rcoc.status === "RETURNED_TO_CM" ? "Resubmit" : t("submit")}
          </Button>
        </div>
      </Card>
    </div>
  );
}