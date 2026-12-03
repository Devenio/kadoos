import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  formatClock,
  formatDuration,
  formatPrice,
  hoursLabel,
  mapUrl,
  orderedHours,
  place,
  text,
  weekdayLabel,
} from "@/lib/shop-format";
import type { ShopDetail } from "@/types/shop";
import { ArrowLeftIcon, ArrowRightIcon, NavigationIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ShopThumb, monogram } from "@/components/shops/shop-thumb";

type ShopProfileProps = {
  locale: Locale;
  dictionary: Dictionary["shops"];
  shop: ShopDetail;
};

export function ShopProfile({ locale, dictionary, shop }: ShopProfileProps) {
  const isPersian = locale === "fa";
  const BackIcon = isPersian ? ArrowRightIcon : ArrowLeftIcon;
  const bookHref = `/${locale}/shops/${shop.slug}/book`;
  const name = text(locale, shop.name);
  const hasMap = shop.lat !== 0 || shop.lng !== 0;
  const todayHours = shop.hours.find((row) => row.weekday === shop.hoursToday.weekday);

  return (
    <article className="mx-auto w-full max-w-5xl px-5 pb-32 pt-6 sm:px-8 sm:pb-24 sm:pt-10">
      <div className="relative">
        <ShopThumb
          photoUrl={shop.photoUrl}
          name={name}
          alt={name}
          className="aspect-[16/9] w-full rounded-[22px] text-6xl sm:aspect-[21/9]"
          sizes="(min-width: 1024px) 960px, 100vw"
          priority
        />
        <Link
          href={`/${locale}/shops`}
          aria-label={dictionary.back}
          className="absolute start-3 top-3 flex size-11 items-center justify-center rounded-[14px] bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
        >
          <BackIcon className="size-5" />
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="font-display text-3xl leading-tight text-balance text-foreground sm:text-4xl">
          {name}
        </h1>
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
            shop.openNow
              ? "bg-success-soft text-success"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {shop.openNow && todayHours?.closesAt
            ? dictionary.openUntil.replace("{time}", formatClock(locale, todayHours.closesAt))
            : shop.openNow
              ? dictionary.openNow
              : dictionary.closedNow}
        </span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {place(locale, shop.neighborhood, shop.city)}
      </p>
      <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
        {text(locale, shop.tagline)}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:gap-3">
        <Button asChild size="touch" className="hidden sm:inline-flex">
          <Link href={bookHref}>{dictionary.bookTime}</Link>
        </Button>
        {hasMap ? (
          <Button asChild size="touch" variant="outline" className="col-span-2 sm:col-span-1">
            <a href={mapUrl(shop.lat, shop.lng)} target="_blank" rel="noreferrer">
              <NavigationIcon className="text-primary" />
              {dictionary.map}
            </a>
          </Button>
        ) : null}
      </div>

      <section aria-labelledby="barbers-h" className="mt-12">
        <h2 id="barbers-h" className="text-lg font-bold text-foreground">
          {dictionary.barbers}
        </h2>
        <ul className="-mx-5 mt-4 flex gap-4 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {shop.barbers.map((barber) => {
            const barberName = text(locale, barber.name);
            return (
              <li key={barber.id} className="flex w-24 shrink-0 flex-col items-center gap-1.5 text-center">
                <span
                  aria-hidden="true"
                  className="flex size-16 items-center justify-center rounded-full border-2 border-border bg-secondary text-xl font-extrabold text-primary"
                >
                  {monogram(barberName)}
                </span>
                <span className="text-sm font-bold text-foreground">{barberName}</span>
                <span className="text-xs leading-5 text-muted-foreground">
                  {text(locale, barber.title)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <section aria-labelledby="services-h">
          <h2 id="services-h" className="text-lg font-bold text-foreground">
            {dictionary.services}
          </h2>
          <ul className="mt-2">
            {shop.services.map((service) => (
              <li
                key={service.id}
                className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground">{text(locale, service.name)}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {formatDuration(locale, service.durationMin)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-bold whitespace-nowrap text-foreground">
                    {formatPrice(locale, service.priceToman)}
                  </span>
                  <Link
                    href={bookHref}
                    className="hidden min-h-11 items-center rounded-xl border border-border px-3 text-sm font-bold text-primary transition-colors hover:border-primary sm:inline-flex"
                  >
                    {dictionary.bookThis}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-8">
          <section aria-labelledby="hours-h" className="rounded-[20px] border border-border bg-card p-5">
            <h2 id="hours-h" className="text-lg font-bold text-foreground">
              {dictionary.hours}
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {orderedHours(shop.hours).map((row) => {
                const today = row.weekday === shop.hoursToday.weekday;
                return (
                  <li
                    key={row.weekday}
                    className={`flex items-baseline justify-between gap-6 ${today ? "font-bold" : ""}`}
                  >
                    <span className={today ? "text-primary" : "text-foreground"}>
                      {weekdayLabel(locale, row.weekday)}
                    </span>
                    <span className={today ? "text-foreground" : "text-muted-foreground"}>
                      {hoursLabel(locale, row)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="about-h">
            <h2 id="about-h" className="text-lg font-bold text-foreground">
              {dictionary.address}
            </h2>
            <p className="mt-3 text-base leading-7 text-foreground">{text(locale, shop.address)}</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {text(locale, shop.description)}
            </p>
          </section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-bar/95 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        <Button asChild size="touch" className="w-full">
          <Link href={bookHref}>{dictionary.bookTime}</Link>
        </Button>
      </div>
    </article>
  );
}
