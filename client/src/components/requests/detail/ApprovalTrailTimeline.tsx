import { formatDateTime } from "@/lib/formatters";
import { useLocale } from "next-intl";
import type { ApprovalTrailEntry } from "@/types/rcoc.types";
import { Card, CardTitle } from "@/components/ui/card";

export function ApprovalTrailTimeline({ entries }: { entries: ApprovalTrailEntry[] }) {
  const locale = useLocale();
  return (
    <Card>
      <CardTitle>Approval trail</CardTitle>
      <ol className="mt-3 space-y-2 text-sm">
        {entries.map((e, i) => (
          <li key={`${e.type}-${i}`} className="border-s-2 border-primary ps-3">
            <p className="font-medium">{e.type}</p>
            <p className="text-muted">
              {e.actorName ?? "—"} · {formatDateTime(e.at, locale)}
            </p>
            {e.comment && <p>{e.comment}</p>}
          </li>
        ))}
      </ol>
    </Card>
  );
}