import { getTranslations } from "next-intl/server";

import { AppShell } from "@/components/app-shell";
import { isDatabaseConfigured } from "@/lib/db";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations();
  const context = isDatabaseConfigured() ? await getAccessContext() : null;
  const grants = context?.grants ?? [];

  return (
    <AppShell
      title={t("app.shellTitle")}
      nav={[
        { href: "/dashboard", labelKey: "dashboard", show: true },
        {
          href: "/people",
          labelKey: "people",
          show: hasPermission(grants, "people.read") || Boolean(context?.ownPersonId),
        },
        {
          href: "/org",
          labelKey: "org",
          show: hasPermission(grants, "org.read"),
        },
      ]}
    >
      {children}
    </AppShell>
  );
}
