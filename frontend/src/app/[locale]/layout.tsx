import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentLocale } from "@/components/document-locale";
import { BottomTabs } from "@/components/layout/bottom-tabs";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { isLocale, localeDirection, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { parseTheme, themeCookieName } from "@/lib/theme";
import { cookies } from "next/headers";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) {
    return {};
  }

  const dictionary = getDictionary(rawLocale);

  return {
    title: dictionary.meta.title,
    description: dictionary.meta.description,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) {
    notFound();
  }

  const locale: Locale = rawLocale;
  const dictionary = getDictionary(locale);
  const cookieStore = await cookies();
  const theme = parseTheme(cookieStore.get(themeCookieName)?.value);

  return (
    <div
      lang={locale}
      dir={localeDirection(locale)}
      className="flex flex-1 flex-col"
    >
      <DocumentLocale locale={locale} />
      <SiteChrome>
        <SiteHeader locale={locale} dictionary={dictionary} />
      </SiteChrome>
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteChrome>
        <SiteFooter locale={locale} dictionary={dictionary} theme={theme} />
      </SiteChrome>
      <BottomTabs locale={locale} nav={dictionary.nav} />
    </div>
  );
}
