"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  labelKey: "dashboard" | "people" | "org";
  show: boolean;
};

export const AppShell = ({
  children,
  title,
  nav,
}: {
  children: React.ReactNode;
  title: string;
  nav: NavItem[];
}) => {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = nav.filter((item) => item.show);

  const links = (
    <nav className="flex flex-col gap-1 p-3">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={cn(
            "flex h-11 items-center rounded-md px-3 text-sm font-medium",
            pathname === item.href || pathname.startsWith(`${item.href}/`)
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/80 hover:bg-sidebar-accent/70",
          )}
        >
          {t(`nav.${item.labelKey}`)}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-full">
      <aside className="hidden w-60 shrink-0 border-r bg-sidebar text-sidebar-foreground md:block">
        <div className="flex h-16 items-center px-4 font-semibold">
          {t("brand.short")}
        </div>
        {links}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b px-4">
          <div className="flex items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                  <span className="sr-only">{t("app.openMenu")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-sidebar p-0 text-sidebar-foreground">
                {links}
              </SheetContent>
            </Sheet>
            <h1 className="text-lg font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <UserButton />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};
