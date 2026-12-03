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
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import Link from "next/link";

type ShopDirectoryProps = {
  locale: Locale;
  dictionary: Dictionary["shops"];
  shops: ShopSummary[];
};

export function ShopDirectory({ locale, dictionary, shops }: ShopDirectoryProps) {
  const isPersian = locale === "fa";

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-28 pt-16 sm:px-8 sm:pt-24">
      <p className="eyebrow">{dictionary.eyebrow}</p>
      <h1
        className={`mt-6 max-w-2xl font-display text-balance text-foreground ${
          isPersian ? "text-5xl leading-[1.3] sm:text-6xl" : "text-5xl leading-[1.05] font-medium sm:text-6xl"
        }`}
      >
        {dictionary.title}
      </h1>
      <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground">
        {dictionary.body}
      </p>
      {/* A directory, not a grid of boxes: rows ruled by hairlines, like a printed guide. */}
      <ul className="mt-14 grid border-t border-border md:grid-cols-2 md:gap-x-12">
        {shops.map((shop) => (
          <li key={shop.slug} className="min-w-0 border-b border-border">
            <Link
              href={`/${locale}/shops/${shop.slug}`}
              className="group flex items-center gap-5 py-6 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ShopThumb
                photoUrl={shop.photoUrl}
                name={text(locale, shop.name)}
                className="size-20 rounded-[18px] text-4xl"
                sizes="80px"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h2 className="font-display text-2xl leading-tight [overflow-wrap:anywhere] text-foreground">
                  {text(locale, shop.name)}
                </h2>
                <span className="truncate text-sm text-muted-foreground">
                  {place(locale, shop.neighborhood, shop.city)}
                </span>
                <span className="flex flex-col gap-1.5 text-sm sm:flex-row sm:items-center sm:gap-2">
                  <span
                    className={`inline-flex items-center gap-2 ${
                      shop.openNow ? "text-success" : "text-muted-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${shop.openNow ? "bg-success" : "bg-muted-foreground/60"}`}
                    />
                    {shop.openNow ? dictionary.openNow : statusAway(dictionary, locale, shop)}
                  </span>
                  {shop.serviceFromToman !== null ? (
                    <span className="text-muted-foreground">
                      <span aria-hidden="true" className="hidden sm:inline">· </span>
                      {dictionary.from} {formatPrice(locale, shop.serviceFromToman)}
                    </span>
                  ) : null}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="hidden size-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors sm:flex group-hover:border-foreground/40 group-hover:text-foreground"
              >
                {isPersian ? <ArrowLeftIcon className="size-4" /> : <ArrowRightIcon className="size-4" />}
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
