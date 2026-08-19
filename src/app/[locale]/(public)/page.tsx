import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export default async function HomePage() {
  const t = await getTranslations();

  return (
    <div>
      <section className="border-b border-border/70">
        <div className="mx-auto grid min-w-0 max-w-5xl gap-10 px-4 py-12 md:grid-cols-[1.15fr_0.85fr] md:items-center md:py-20">
          <div className="min-w-0 space-y-5">
            <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
              {t("brand.short")}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-pretty md:text-5xl">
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
            </div>
          </div>
          <Card className="border-none bg-card/90 ring-1 ring-foreground/8">
            <CardHeader className="border-b border-gold/30">
              <CardTitle className="text-lg">{t("public.serviceTimes")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-2">
              <div>
                <p className="text-sm font-medium">{t("public.sunday")}</p>
                <p className="text-2xl font-semibold tracking-tight">
                  {t("public.sundayTimes")}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">{t("public.weekday")}</p>
                <p className="text-muted-foreground">{t("public.weekdayTimes")}</p>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("public.placeholderNote")}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-14">
        <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
          {t("public.visitEyebrow")}
        </p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-balance">
          {t("public.visitTitle")}
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{t("public.visitBody")}</p>
      </section>
    </div>
  );
}
