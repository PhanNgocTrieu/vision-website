import { AppNav, type AppNavItem } from "@/components/app-nav";
import { isDatabaseConfigured } from "@/lib/db";
import { hasPermission } from "@/server/rbac";
import { getAccessContext } from "@/server/session";

export const AppSidebarNav = async () => {
  let context = null;
  try {
    context = isDatabaseConfigured() ? await getAccessContext() : null;
  } catch (error) {
    console.error("Sidebar could not load access context", error);
  }

  const grants = context?.grants ?? [];
  const items: AppNavItem[] = [
    { href: "/dashboard", labelKey: "dashboard", show: true },
    { href: "/help", labelKey: "help", show: true },
    {
      href: "/people",
      labelKey: "people",
      show: hasPermission(grants, "people.read") || Boolean(context?.ownPersonId),
    },
    { href: "/org", labelKey: "org", show: hasPermission(grants, "org.read") },
    { href: "/events", labelKey: "events", show: hasPermission(grants, "events.read") },
    { href: "/resources", labelKey: "resources", show: hasPermission(grants, "resources.read") },
    { href: "/tasks", labelKey: "tasks", show: hasPermission(grants, "tasks.read") },
    { href: "/finance", labelKey: "finance", show: hasPermission(grants, "finance.read") },
    { href: "/documents", labelKey: "documents", show: hasPermission(grants, "documents.read") },
    { href: "/announcements", labelKey: "news", show: hasPermission(grants, "news.read") },
    {
      href: "/discipleship",
      labelKey: "discipleship",
      show: hasPermission(grants, "discipleship.read"),
    },
    { href: "/missions", labelKey: "missions", show: hasPermission(grants, "missions.read") },
    { href: "/reports", labelKey: "reports", show: hasPermission(grants, "reports.read") },
    { href: "/audit", labelKey: "audit", show: hasPermission(grants, "audit.read") },
    { href: "/settings", labelKey: "settings", show: Boolean(context) },
  ];

  return <AppNav items={items} />;
};
