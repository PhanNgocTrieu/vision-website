import { getTranslations } from "next-intl/server";

import { ContentSlider } from "@/components/content-slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export default async function HomePage() {
  const t = await getTranslations();
  const slides = [
    { title: t("public.serviceTimes"), body: `${t("public.sunday")}: ${t("public.sundayTimes")}` },
    { title: t("public.visitTitle"), body: t("public.visitBody") },
    { title: t("guide.title"), body: t("guide.intro") },
  ];

  return (
    <div>
      <section className="border-b border-border/60">
        <div className="mx-auto grid min-w-0 max-w-5xl gap-10 px-4 py-14 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-24">
          <div className="min-w-0 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] whitespace-nowrap text-primary uppercase">
              {t("brand.short")}
            </p>
            <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance md:text-5xl">
              {t("public.heroTitle")}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
              {t("public.heroBody")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/sign-in">{t("public.ctaLogin")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/news">{t("public.ctaLearn")}</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/guide">{t("public.ctaGuide")}</Link>
              </Button>
            </div>
          </div>
          <ContentSlider slides={slides} />
        </div>
      </section>
      <section className="mx-auto grid max-w-5xl gap-4 px-4 py-14 md:grid-cols-3">
        {(["worship", "community", "serve"] as const).map((key) => (
          <Card key={key} className="border-none">
            <CardHeader>
              <CardTitle className="font-heading text-lg text-balance">
                {t(`public.features.${key}.title`)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
                {t(`public.features.${key}.body`)}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
