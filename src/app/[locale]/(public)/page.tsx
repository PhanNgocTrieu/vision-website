import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export default async function HomePage() {
  const t = await getTranslations();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-12">
      <section className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div className="space-y-5">
          <p className="text-sm font-medium tracking-wide text-primary uppercase">
            {t("brand.short")}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            {t("public.heroTitle")}
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            {t("public.heroBody")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-11">
              <Link href="/sign-in">{t("public.ctaLogin")}</Link>
            </Button>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{t("public.serviceTimes")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="font-medium">{t("public.sunday")}</p>
              <p className="text-muted-foreground">{t("public.sundayTimes")}</p>
            </div>
            <div>
              <p className="font-medium">{t("public.weekday")}</p>
              <p className="text-muted-foreground">{t("public.weekdayTimes")}</p>
            </div>
            <p className="text-muted-foreground">{t("public.placeholderNote")}</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
