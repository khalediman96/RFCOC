import { cn } from "@/lib/utils";

type BannerTone = "info" | "warning" | "unassigned" | "assigned" | "peer" | "danger";

const toneClasses: Record<BannerTone, string> = {
  info: "bg-[var(--color-banner-info-bg)] text-[var(--color-banner-info-text)]",
  warning: "bg-[var(--color-banner-warning-bg)] text-[var(--color-banner-warning-text)]",
  unassigned: "bg-[var(--color-banner-unassigned-bg)] text-[var(--color-banner-warning-text)]",
  assigned: "bg-[var(--color-banner-assigned-bg)] text-[var(--color-banner-info-text)]",
  peer: "bg-[var(--color-banner-peer-bg)] text-[var(--color-muted)]",
  danger: "bg-red-50 text-danger",
};

export function StatusBanner({
  tone = "info",
  children,
  className,
}: {
  tone?: BannerTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[25px] border border-border px-4 py-3 text-sm",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </div>
  );
}