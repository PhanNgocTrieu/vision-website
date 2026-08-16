"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { AppNav, type AppNavItem } from "@/components/app-nav";
import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";

export const AppShell = ({
  children,
  title,
  nav,
}: {
  children: React.ReactNode;
  title: string;
  nav: AppNavItem[];
}) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const items = nav.filter((item) => item.show);

  return (
    <div className="flex min-h-full">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <Link
          href="/dashboard"
          className="flex h-16 items-center gap-2.5 px-5"
        >
          <BrandMark />
          <span className="font-semibold tracking-tight">{t("brand.short")}</span>
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AppNav items={items} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b bg-card/70 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="size-5" />
                  <span className="sr-only">{t("app.openMenu")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 bg-sidebar p-0 text-sidebar-foreground"
              >
                <div className="flex h-16 items-center gap-2.5 px-5">
                  <BrandMark />
                  <span className="font-semibold">{t("brand.short")}</span>
                </div>
                <AppNav items={items} onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
          </div>
          <div className="flex items-center gap-3">
            <LocaleSwitcher />
            <UserButton
              appearance={{
                elements: { avatarBox: "size-9 ring-1 ring-gold/40" },
              }}
            />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
