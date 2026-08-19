import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Be_Vietnam_Pro, Fraunces, Noto_Sans_KR } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { AmbientBackground } from "@/components/ambient-background";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { routing, localizedPath } from "@/i18n/routing";
import { clerkAppearance } from "@/lib/clerk-appearance";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-fraunces",
  weight: ["500", "600", "700"],
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
});

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  variable: "--font-kr",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
  fallback: ["Apple SD Gothic Neo", "Malgun Gothic", "sans-serif"],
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
        suppressHydrationWarning
        className={`${beVietnam.variable} ${fraunces.variable} ${notoSansKr.variable} h-full overflow-x-hidden antialiased`}
      >
        <body className="min-h-full min-w-0 bg-background font-sans text-foreground">
          <ThemeProvider>
            <AmbientBackground />
            <NextIntlClientProvider messages={messages}>
              {children}
              <Toaster />
            </NextIntlClientProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
