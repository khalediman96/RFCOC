"use client";

import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { notificationService } from "@/services/notification.service";
import { Button } from "@/components/ui/button";

export function NotificationBell() {
  const t = useTranslations("common");
  const { data = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationService.list(),
    refetchInterval: 30000,
  });
  const unread = data.filter((n) => !n.readAt).length;

  return (
    <details className="relative">
      <summary className="list-none">
        <Button variant="outline" size="sm" className="relative">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -end-1 rounded-full bg-danger px-1.5 text-[10px] text-white">
              {unread}
            </span>
          )}
        </Button>
      </summary>
      <div className="absolute end-0 z-50 mt-2 w-80 rounded-md border border-border bg-panel p-3 shadow-lg">
        <p className="mb-2 text-sm font-semibold text-primary-dark">{t("notifications")}</p>
        <ul className="max-h-72 space-y-2 overflow-auto text-sm">
          {data.length === 0 && <li className="text-muted">—</li>}
          {data.map((n) => (
            <li key={n._id} className="rounded-md bg-surface p-2">
              <p className="font-medium">{n.title}</p>
              <p className="text-muted">{n.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}