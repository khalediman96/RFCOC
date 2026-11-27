import { PortalShell } from "@/components/layout/PortalShell";
import { PortalPageHeadProvider } from "@/components/layout/PortalPageHead";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalPageHeadProvider>
      <PortalShell>{children}</PortalShell>
    </PortalPageHeadProvider>
  );
}