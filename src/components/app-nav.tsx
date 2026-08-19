"use client";

import {
  BookOpen,
  Calendar,
  CircleHelp,
  ClipboardList,
  FileText,
  Landmark,
  LayoutDashboard,
  Megaphone,
  ScrollText,
  Shield,
  Users,
  UsersRound,
  Wallet,
  Waypoints,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentType } from "react";

import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type AppNavItem = {
  href: string;
  labelKey: string;
  show: boolean;
};

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  people: Users,
  org: UsersRound,
  events: Calendar,
  resources: Landmark,
  tasks: ClipboardList,
  finance: Wallet,
  documents: FileText,
  news: Megaphone,
  discipleship: BookOpen,
  missions: Waypoints,
  reports: ScrollText,
  audit: ScrollText,
  settings: Shield,
  help: CircleHelp,
};

const GROUPS = [
  { id: "overview", keys: ["dashboard", "help", "settings"] },
  { id: "community", keys: ["people", "org", "discipleship", "missions"] },
  { id: "operations", keys: ["events", "resources", "tasks", "documents", "news"] },
  { id: "stewardship", keys: ["finance", "reports", "audit"] },
] as const;

export const AppNav = ({
  items,
  onNavigate,
}: {
  items: AppNavItem[];
  onNavigate?: () => void;
}) => {
  const t = useTranslations();
  const pathname = usePathname();
  const visible = items.filter((item) => item.show);

  return (
    <nav className="flex flex-col gap-5 px-2 py-3">
      {GROUPS.map((group) => {
        const rows = visible.filter((item) =>
          (group.keys as readonly string[]).includes(item.labelKey),
        );
        if (rows.length === 0) {
          return null;
        }

        return (
          <div key={group.id} className="space-y-0.5">
            <p className="truncate px-2 pb-1 text-[10px] font-medium tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase">
              {t(`nav.groups.${group.id}`)}
            </p>
            {rows.map((item) => {
              const Icon = ICONS[item.labelKey] ?? LayoutDashboard;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex h-9 min-w-0 items-center gap-2 rounded-lg px-2 text-sm transition-all duration-200",
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-sm"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0 opacity-80" />
                  <span className="truncate">{t(`nav.${item.labelKey}`)}</span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
};
