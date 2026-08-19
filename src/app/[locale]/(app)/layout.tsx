import { Suspense } from "react";
import { getTranslations } from "next-intl/server";

import { AppAccessChip } from "@/components/app-access-chip";
import { AppNavSkeleton } from "@/components/app-nav-skeleton";
import { AppShell } from "@/components/app-shell";
import { AppSidebarNav } from "@/components/app-sidebar-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations();

  return (
    <AppShell
      title={t("app.shellTitle")}
      nav={
        <Suspense fallback={<AppNavSkeleton />}>
          <AppSidebarNav />
        </Suspense>
      }
      mobileNav={
        <Suspense fallback={<AppNavSkeleton />}>
          <AppSidebarNav />
        </Suspense>
      }
      access={
        <Suspense fallback={<div className="hidden h-6 w-14 rounded-full bg-muted sm:block" />}>
          <AppAccessChip />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
