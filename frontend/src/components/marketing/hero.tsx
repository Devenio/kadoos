import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";

type HeroProps = {
  locale: Locale;
  dictionary: Dictionary["hero"];
};

export function Hero({ locale, dictionary }: HeroProps) {
  const isPersian = locale === "fa";

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28 lg:pt-36">
      <p className="eyebrow">{dictionary.eyebrow}</p>
      <h1
        className={cn(
          "mt-8 max-w-4xl font-display text-balance text-foreground",
          isPersian
            ? "text-[3.4rem] leading-[1.25] sm:text-7xl sm:leading-[1.2] lg:text-[5.5rem]"
            : "text-[3.25rem] leading-[1.02] font-medium tracking-[-0.01em] sm:text-7xl lg:text-[5.75rem]",
        )}
      >
        {dictionary.title}
      </h1>
      <p className="mt-8 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
        {dictionary.body}
      </p>
      <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button asChild size="touch">
          <Link href={`/${locale}/shops`}>
            {dictionary.primary}
            <ArrowRightIcon className="rtl:rotate-180" />
          </Link>
        </Button>
        <Button asChild size="touch" variant="outline">
          <Link href={`/${locale}/booking`}>{dictionary.secondary}</Link>
        </Button>
      </div>
    </section>
  );
}
