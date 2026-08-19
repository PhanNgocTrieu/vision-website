import { getTranslations } from "next-intl/server";

import { PublicHeader } from "@/components/public-header";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations();

  return (
    <div className="flex min-h-full flex-col">
      <PublicHeader />
      <main className="page-enter flex-1">{children}</main>
      <footer className="border-t border-border/70 py-10">
        <p className="mx-auto max-w-5xl px-4 text-center text-sm text-pretty text-muted-foreground">
          {t("public.footerNote")}
        </p>
      </footer>
    </div>
  );
}
