import { SignIn } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { localizedPath } from "@/i18n/routing";

export default async function SignInPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-6 px-4 py-12">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-xl font-semibold">{t("brand.name")}</h1>
        <LocaleSwitcher />
      </div>
      <SignIn
        routing="path"
        path={localizedPath(locale, "/sign-in")}
        fallbackRedirectUrl={localizedPath(locale, "/dashboard")}
      />
      <p className="text-center text-sm text-muted-foreground">
        {t("auth.signUpHidden")}
      </p>
    </div>
  );
}
