"use client";

import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";

export const AppShell = ({
  children,
  title,
  nav,
  mobileNav,
  access,
}: {
  children: ReactNode;
  title: string;
  nav: ReactNode;
  mobileNav: ReactNode;
  access: ReactNode;
}) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-full min-w-0">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar/90 text-sidebar-foreground backdrop-blur-md lg:flex lg:flex-col">
        <Link href="/dashboard" className="flex h-14 items-center gap-2.5 px-4">
          <BrandMark />
          <span className="truncate font-heading text-base font-semibold tracking-tight">
            {t("brand.short")}
          </span>
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto">{nav}</div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 min-w-0 items-center justify-between gap-2 border-b bg-card/70 px-3 backdrop-blur-md md:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="size-5" />
                  <span className="sr-only">{t("app.openMenu")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-80 bg-sidebar p-0 text-sidebar-foreground"
              >
                <div className="flex h-14 items-center gap-2.5 px-4">
                  <BrandMark />
                  <span className="truncate font-heading font-semibold">
                    {t("brand.short")}
                  </span>
                </div>
                <div onClick={() => setOpen(false)}>{mobileNav}</div>
              </SheetContent>
            </Sheet>
            <p className="truncate text-sm font-medium whitespace-nowrap text-muted-foreground">
              {title}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {access}
            <ThemeToggle />
            <LocaleSwitcher />
            <UserButton
              appearance={{
                elements: { avatarBox: "size-8 ring-1 ring-border" },
              }}
            />
          </div>
        </header>
        <main className="min-w-0 flex-1 overflow-x-hidden p-4 md:p-6">
          <div className="page-enter mx-auto w-full min-w-0 max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
