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
import { SectionTabs } from "@/components/shops/section-tabs";
import { ShopThumb, monogram } from "@/components/shops/shop-thumb";
import { cn } from "@/lib/utils";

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
  const sectionTitle = cn(
    "font-display text-foreground",
    isPersian ? "text-3xl leading-snug" : "text-3xl leading-tight font-medium",
  );

  return (
    <article className="mx-auto w-full max-w-5xl px-6 pb-36 pt-6 sm:px-8 sm:pb-28 sm:pt-10">
      {/* A real photo earns the wide cover; without one, the shop's plaque sits beside the
          name so the shop's details, not a placeholder, fill the first screen. */}
      {shop.photoUrl ? (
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
            className="absolute start-3 top-3 flex size-11 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-sm transition-colors hover:bg-background"
          >
            <BackIcon className="size-5" />
          </Link>
        </div>
      ) : (
        <Link
          href={`/${locale}/shops`}
          aria-label={dictionary.back}
          className="-ms-1 flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/40"
        >
          <BackIcon className="size-5" />
        </Link>
      )}

      <header className="mt-10 flex items-center gap-5 sm:mt-14 sm:gap-7">
        {shop.photoUrl ? null : (
          <ShopThumb
            photoUrl=""
            name={name}
            className="size-20 rounded-[20px] text-4xl sm:size-28 sm:rounded-[26px] sm:text-6xl"
            sizes="112px"
          />
        )}
        <div className="min-w-0">
          <p className="eyebrow">{place(locale, shop.neighborhood, shop.city)}</p>
          <h1
            className={cn(
              "mt-3 font-display text-balance [overflow-wrap:anywhere] text-foreground",
              isPersian
                ? "text-[2.75rem] leading-[1.25] sm:text-6xl"
                : "text-[2.75rem] leading-[1.02] font-medium sm:text-6xl",
            )}
          >
            {name}
          </h1>
        </div>
      </header>

      <p
        className={cn(
          "mt-8 inline-flex items-center gap-2 text-sm",
          shop.openNow ? "text-success" : "text-muted-foreground",
        )}
      >
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", shop.openNow ? "bg-success" : "bg-muted-foreground/60")}
        />
        {shop.openNow && todayHours?.closesAt
          ? dictionary.openUntil.replace("{time}", formatClock(locale, todayHours.closesAt))
          : shop.openNow
            ? dictionary.openNow
            : dictionary.closedNow}
      </p>
      <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">
        {text(locale, shop.tagline)}
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="touch" className="hidden sm:inline-flex">
          <Link href={bookHref}>{dictionary.bookTime}</Link>
        </Button>
        {hasMap ? (
          <Button asChild size="touch" variant="outline">
            <a href={mapUrl(shop.lat, shop.lng)} target="_blank" rel="noreferrer">
              <NavigationIcon />
              {dictionary.map}
            </a>
          </Button>
        ) : null}
      </div>

      <SectionTabs
        label={dictionary.sections}
        sections={[
          { id: "services", label: dictionary.services },
          { id: "barbers", label: dictionary.barbers },
          { id: "hours", label: dictionary.hours },
          { id: "address", label: dictionary.address },
        ]}
      />

      <div className="mt-12 grid gap-20 lg:mt-20 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
        {/* The services read as a barber's price board: name, dotted leader, price. */}
        <section id="services" aria-labelledby="services-h">
          <h2 id="services-h" className={sectionTitle}>
            {dictionary.services}
          </h2>
          <ul className="mt-8 border-t border-border">
            {shop.services.map((service) => (
              <li key={service.id} className="border-b border-border">
                <Link
                  href={bookHref}
                  className="group block py-5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="min-w-0 font-display text-xl leading-snug [overflow-wrap:anywhere] text-foreground sm:text-2xl">
                      {text(locale, service.name)}
                    </span>
                    <span aria-hidden="true" className="leader" />
                    <span className="shrink-0 text-base whitespace-nowrap text-foreground tabular-nums">
                      {formatPrice(locale, service.priceToman)}
                    </span>
                  </span>
                  <span className="mt-1.5 flex items-center justify-between gap-4 text-sm text-muted-foreground">
                    <span>{formatDuration(locale, service.durationMin)}</span>
                    <span className="hidden transition-colors group-hover:text-foreground sm:inline">
                      {dictionary.bookThis}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-16">
          <section id="barbers" aria-labelledby="barbers-h">
            <h2 id="barbers-h" className={sectionTitle}>
              {dictionary.barbers}
            </h2>
            <ul className="mt-8 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-3">
              {shop.barbers.map((barber) => {
                const barberName = text(locale, barber.name);
                return (
                  <li key={barber.id} className="flex flex-col items-center gap-2 text-center">
                    <span
                      aria-hidden="true"
                      className="plaque relative flex size-18 items-center justify-center rounded-full font-display text-3xl leading-none text-foreground"
                    >
                      {monogram(barberName)}
                    </span>
                    <span className="mt-1 max-w-full text-sm font-medium [overflow-wrap:anywhere] text-foreground">{barberName}</span>
                    <span className="text-xs leading-5 text-muted-foreground">
                      {text(locale, barber.title)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="hours" aria-labelledby="hours-h">
            <h2 id="hours-h" className={sectionTitle}>
              {dictionary.hours}
            </h2>
            <ul className="mt-8 border-t border-border text-sm">
              {orderedHours(shop.hours).map((row) => {
                const today = row.weekday === shop.hoursToday.weekday;
                return (
                  <li
                    key={row.weekday}
                    aria-current={today ? "date" : undefined}
                    className="flex items-baseline justify-between gap-6 border-b border-border py-3"
                  >
                    <span
                      className={cn(
                        "inline-flex items-center gap-2",
                        today ? "font-semibold text-foreground" : "text-foreground",
                      )}
                    >
                      {weekdayLabel(locale, row.weekday)}
                      {today ? (
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "tabular-nums",
                        today ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {hoursLabel(locale, row)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="address" aria-labelledby="about-h">
            <h2 id="about-h" className={sectionTitle}>
              {dictionary.address}
            </h2>
            <p className="mt-6 text-base leading-7 text-foreground">{text(locale, shop.address)}</p>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {text(locale, shop.description)}
            </p>
          </section>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-bar/90 px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        <div className="flex items-center gap-4">
          {shop.serviceFromToman !== null ? (
            <p className="shrink-0 leading-tight">
              <span className="block text-xs text-muted-foreground">{dictionary.from}</span>
              <span className="text-base font-medium text-foreground tabular-nums">
                {formatPrice(locale, shop.serviceFromToman)}
              </span>
            </p>
          ) : null}
          <Button asChild size="touch" className="flex-1">
            <Link href={bookHref}>{dictionary.bookTime}</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
