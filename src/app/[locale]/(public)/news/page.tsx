import { getLocale, getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { listDocuments } from "@/server/documents/queries";
import { listAnnouncements } from "@/server/news/queries";
import { isDatabaseConfigured } from "@/lib/db";

export default async function PublicNewsPage() {
  const t = await getTranslations();
  const locale = await getLocale();
  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <EmptyState message={t("errors.db")} />
      </div>
    );
  }

  const [news, docs] = await Promise.all([
    listAnnouncements(null, locale, true),
    listDocuments(null, "public"),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-14">
      <div>
        <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
          {t("brand.short")}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{t("news.title")}</h1>
      </div>
      {news.length === 0 ? (
        <EmptyState message={t("news.emptyPublic")} />
      ) : (
        news.map((item) => (
          <article
            key={item.id}
            className="rounded-xl bg-card p-6 ring-1 ring-foreground/8"
          >
            <h2 className="text-xl font-medium tracking-tight">{item.title}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
          </article>
        ))
      )}
      {docs.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-xl font-medium">{t("documents.public")}</h2>
          {docs.map((doc) => (
            <a key={doc.id} href={doc.blobUrl} className="block underline">
              {doc.title}
            </a>
          ))}
        </section>
      ) : null}
    </div>
  );
}
