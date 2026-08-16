import { SignUp } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AuthFrame } from "@/components/auth-frame";
import { localizedPath } from "@/i18n/routing";

export default async function SignUpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <AuthFrame title={t("brand.name")} note={t("auth.signUpHidden")}>
      <SignUp
        routing="path"
        path={localizedPath(locale, "/sign-up")}
        fallbackRedirectUrl={localizedPath(locale, "/dashboard")}
      />
    </AuthFrame>
  );
}
