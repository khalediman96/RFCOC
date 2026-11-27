"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { RcocRequest } from "@/types/rcoc.types";
import { Badge } from "@/components/ui/badge";
import { STATUS_COLORS } from "@/lib/constants";
import { formatDateTime } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export function RequestsTable({
  items,
  detailPath,
}: {
  items: RcocRequest[];
  detailPath: (id: string) => string;
}) {
  const t = useTranslations("status");
  const locale = useLocale();
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="min-w-full text-sm">
        <thead className="bg-surface text-start">
          <tr>
            <th className="px-3 py-2">Request #</th>
            <th className="px-3 py-2">SSP #</th>
            <th className="px-3 py-2">Status</th>
            <th className="px-3 py-2">Updated</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row._id} className="border-t border-border bg-[var(--color-row-bg)]/40">
              <td className="px-3 py-2">
                <Link className="text-primary hover:underline" href={detailPath(row._id)}>
                  {row.requestNumber ?? row._id.slice(-6)}
                </Link>
              </td>
              <td className="px-3 py-2">{row.sspNumber}</td>
              <td className="px-3 py-2">
                <Badge
                  className={cn(
                    "figma-status-chip border-0 shadow-none hover:bg-inherit",
                    STATUS_COLORS[row.status]
                  )}
                >
                  {t(row.status)}
                </Badge>
              </td>
              <td className="px-3 py-2 text-muted">{formatDateTime(row.updatedAt, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}