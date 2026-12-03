import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  formatClock,
  formatPrice,
  place,
  text,
  weekdayLabel,
} from "@/lib/shop-format";
import type { ShopSummary } from "@/types/shop";
import { ShopThumb } from "@/components/shops/shop-thumb";
import { ArrowLeftIcon, ArrowRightIcon, Clock3Icon } from "lucide-react";
import Link from "next/link";

type ShopDirectoryProps = {
  locale: Locale;
  dictionary: Dictionary["shops"];
  shops: ShopSummary[];
};

export function ShopDirectory({ locale, dictionary, shops }: ShopDirectoryProps) {
  const isPersian = locale === "fa";

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-24 pt-12 sm:px-8 sm:pt-20">
      <p
        className={
          isPersian
            ? "text-xs font-medium tracking-wide text-muted-foreground"
            : "text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase"
        }
      >
        {dictionary.eyebrow}
      </p>
      <h1
        className={`mt-4 max-w-2xl font-display text-4xl leading-snug tracking-tight text-foreground sm:text-5xl ${
          isPersian ? "font-normal" : "font-medium"
        }`}
      >
        {dictionary.title}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground">
        {dictionary.body}
      </p>
      <ul className="mt-12 grid gap-3 md:grid-cols-2">
        {shops.map((shop) => (
          <li key={shop.slug}>
            <Link
              href={`/${locale}/shops/${shop.slug}`}
              className="group flex h-full gap-3.5 rounded-[20px] border border-border bg-card p-3 transition-colors hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <ShopThumb
                photoUrl={shop.photoUrl}
                name={text(locale, shop.name)}
                className="size-22 rounded-[14px] text-3xl sm:size-24"
                sizes="96px"
              />
              <span className="flex min-w-0 flex-1 flex-col justify-center gap-1">
                <span className="flex items-start justify-between gap-2">
                  <h2 className="text-base leading-7 font-bold text-foreground">
                    {text(locale, shop.name)}
                  </h2>
                  {isPersian ? (
                    <ArrowLeftIcon className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  ) : (
                    <ArrowRightIcon className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  )}
                </span>
                <span className="truncate text-sm text-muted-foreground">
                  {place(locale, shop.neighborhood, shop.city)}
                  {shop.serviceFromToman !== null
                    ? ` · ${dictionary.from} ${formatPrice(locale, shop.serviceFromToman)}`
                    : null}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-sm ${
                    shop.openNow ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <Clock3Icon className="size-3.5 shrink-0" />
                  {shop.openNow ? dictionary.openNow : statusAway(dictionary, locale, shop)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function statusAway(
  dictionary: Dictionary["shops"],
  locale: Locale,
  shop: ShopSummary,
): string {
  if (shop.nextOpen && shop.nextOpen.weekday === shop.hoursToday.weekday) {
    return `${dictionary.opensAt} ${formatClock(locale, shop.nextOpen.opensAt)}`;
  }

  if (shop.nextOpen) {
    return `${dictionary.opens} ${weekdayLabel(locale, shop.nextOpen.weekday)}`;
  }

  return dictionary.closedNow;
}
