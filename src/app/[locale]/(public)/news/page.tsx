import { getLocale, getTranslations } from "next-intl/server";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SurfaceList, SurfaceRow } from "@/components/surface-list";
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
      <PageHeader title={t("news.title")} description={t("guide.news.body")} />
      {news.length === 0 ? (
        <EmptyState message={t("news.emptyPublic")} />
      ) : (
        <div className="space-y-4">
          {news.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-card/90 p-6 ring-1 ring-foreground/8"
            >
              <h2 className="font-heading text-xl font-medium tracking-tight text-balance">
                {item.title}
              </h2>
              <p className="mt-2 leading-relaxed text-pretty text-muted-foreground">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      )}
      {docs.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-heading text-xl font-medium">{t("documents.public")}</h2>
          <SurfaceList>
            {docs.map((doc) => (
              <a key={doc.id} href={doc.blobUrl} className="block">
                <SurfaceRow>
                  <p className="truncate font-medium hover:text-primary">{doc.title}</p>
                </SurfaceRow>
              </a>
            ))}
          </SurfaceList>
        </section>
      ) : null}
    </div>
  );
}
