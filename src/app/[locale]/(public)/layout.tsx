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
      <main className="flex-1">{children}</main>
      <footer className="border-t py-8">
        <p className="mx-auto max-w-5xl px-4 text-center text-sm text-muted-foreground">
          {t("public.footerNote")}
        </p>
      </footer>
    </div>
  );
}
