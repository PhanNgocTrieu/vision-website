import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Be_Vietnam_Pro, Noto_Sans_KR } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { Toaster } from "@/components/ui/sonner";
import { routing, localizedPath } from "@/i18n/routing";
import { clerkAppearance } from "@/lib/clerk-appearance";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-kr",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Vision Church",
  description: "Hội Thánh Vision — public site and church management",
};

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <ClerkProvider
      appearance={clerkAppearance}
      signInUrl={localizedPath(locale, "/sign-in")}
      signUpUrl={localizedPath(locale, "/sign-up")}
      afterSignOutUrl={localizedPath(locale, "/")}
      signInFallbackRedirectUrl={localizedPath(locale, "/dashboard")}
      signUpFallbackRedirectUrl={localizedPath(locale, "/dashboard")}
    >
      <html
        lang={locale}
        className={`${beVietnam.variable} ${notoSansKr.variable} h-full overflow-x-hidden antialiased`}
      >
        <body className="min-h-full min-w-0 bg-background font-sans text-foreground">
          <NextIntlClientProvider messages={messages}>
            {children}
            <Toaster />
          </NextIntlClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
