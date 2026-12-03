"use client";

import { BookingCard } from "@/components/booking/booking-card";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ApiError } from "@/lib/api/client";
import { getAvailability, requestZarinpalPayment } from "@/lib/api/booking";
import { isMobilePhone } from "@/lib/phone";
import { forgetGuest, rememberGuest, rememberedGuest } from "@/lib/remembered-guest";
import {
  formatClock,
  formatDayButton,
  formatDuration,
  formatPrice,
  monogram,
  text,
} from "@/lib/shop-format";
import type { Appointment, AvailabilityDay } from "@/types/booking";
import type { ShopDetail } from "@/types/shop";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PlusIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

type Step = "service" | "barber" | "day" | "time" | "details" | "done";

const steps: Exclude<Step, "done">[] = ["service", "barber", "day", "time", "details"];

type BookingFlowProps = {
  locale: Locale;
  dictionary: Dictionary;
  shop: ShopDetail;
};

const fieldClass =
  "mt-2 h-13 w-full rounded-2xl border border-input bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function BookingFlow({ locale, dictionary, shop }: BookingFlowProps) {
  const copy = dictionary.book;
  const isPersian = locale === "fa";
  const headingClass = isPersian
    ? "mt-8 font-display text-4xl leading-[1.3] text-balance text-foreground sm:text-5xl"
    : "mt-8 font-display text-4xl leading-[1.08] font-medium text-balance text-foreground sm:text-5xl";
  const BackIcon = isPersian ? ArrowRightIcon : ArrowLeftIcon;

  const [step, setStep] = useState<Step>("service");
  const [serviceId, setServiceId] = useState<string>();
  const [barberId, setBarberId] = useState<string | "any">();
  const [date, setDate] = useState<string>();
  const [time, setTime] = useState<string>();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [days, setDays] = useState<AvailabilityDay[]>([]);
  const [loadingDays, setLoadingDays] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [booking, setBooking] = useState<Appointment>();
  const [prefilled, setPrefilled] = useState(false);

  // A returning customer finds their name and phone already filled in.
  useEffect(() => {
    const guest = rememberedGuest();
    if (guest) {
      setName(guest.name);
      setPhone(guest.phone);
      setPrefilled(true);
    }
  }, []);

  const service = shop.services.find((item) => item.id === serviceId);
  const barber =
    barberId && barberId !== "any"
      ? shop.barbers.find((item) => item.id === barberId)
      : undefined;
  const selectedDay = days.find((item) => item.date === date);
  const question = step === "done" ? "details" : step;
  const stepIndex = steps.indexOf(question);

  useEffect(() => {
    if (!serviceId || !barberId) {
      return;
    }
    let cancelled = false;
    setLoadingDays(true);
    setError(undefined);
    getAvailability(shop.slug, serviceId, barberId === "any" ? undefined : barberId)
      .then((result) => {
        if (!cancelled) {
          setDays(result);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(copy.timesError);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingDays(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [barberId, copy.timesError, serviceId, shop.slug]);

  function goBack() {
    setError(undefined);
    if (step === "barber") setStep("service");
    else if (step === "day") setStep("barber");
    else if (step === "time") setStep("day");
    else if (step === "details") setStep("time");
  }

  async function submit() {
    if (!serviceId || !barberId || !date || !time) {
      return;
    }
    setSubmitting(true);
    setError(undefined);
    try {
      const started = await requestZarinpalPayment(shop.slug, {
        serviceId,
        barberId: barberId === "any" ? undefined : barberId,
        date,
        time,
        customerName: name,
        customerPhone: phone,
        locale,
      });
      rememberGuest({ name, phone });
      window.location.assign(started.redirectUrl);
    } catch (caught) {
      setError(caught instanceof ApiError ? userFacingError(caught, copy) : copy.submitError);
      setSubmitting(false);
    }
  }

  if (step === "done" && booking) {
    return (
      <section className="mx-auto w-full max-w-xl px-6 pb-16 pt-12 sm:px-8 sm:pt-16">
        <div className="flex flex-col items-center text-center">
          <span className="plaque relative flex size-20 items-center justify-center rounded-full text-success">
            <CheckIcon className="size-8" strokeWidth={2} />
          </span>
          <p className="mt-6 text-sm text-success">{copy.doneEyebrow}</p>
          <h1 className={headingClass.replace("mt-8", "mt-3")}>{copy.doneTitle}</h1>
          <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">{copy.doorHint}</p>
        </div>
        <div className="mt-10">
          <BookingCard locale={locale} dictionary={dictionary} booking={booking} />
        </div>
        <div className="mt-10 flex flex-col gap-3">
          <Button asChild size="touch">
            <Link href={`/${locale}/booking`}>{copy.findBooking}</Link>
          </Button>
          <Button asChild size="touch" variant="outline">
            <Link href={`/${locale}/shops`}>{copy.backShops}</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-xl px-6 pb-36 pt-6 sm:px-8 sm:pb-16 sm:pt-10">
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/shops/${shop.slug}`}
          aria-label={text(locale, shop.name)}
          className="-ms-1 flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/40"
        >
          <BackIcon className="size-5" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{text(locale, shop.name)}</p>
          <p className="text-sm text-foreground tabular-nums">
            {copy.step} {isPersian ? toFaStep(stepIndex + 1) : stepIndex + 1} {copy.of}{" "}
            {isPersian ? toFaStep(steps.length) : steps.length}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {steps.map((item, index) => (
          <span
            key={item}
            className={`h-0.5 rounded-full transition-colors duration-300 ${
              index <= stepIndex ? "bg-foreground" : "bg-border"
            }`}
          />
        ))}
      </div>

      <h1 className={headingClass}>
        {copy.titles[question]}
      </h1>
      <p className="mt-4 text-base leading-7 text-muted-foreground">{copy.helps[question]}</p>

      <div
        className={`mt-10 ${
          step === "day" && !loadingDays
            ? "grid grid-cols-4 gap-2"
            : step === "service" || step === "barber"
              ? "border-t border-border"
              : ""
        }`}
      >
        {step === "service"
          ? shop.services.map((item) => (
              <Choice
                key={item.id}
                selected={serviceId === item.id}
                title={text(locale, item.name)}
                subtitle={formatDuration(locale, item.durationMin)}
                trailing={formatPrice(locale, item.priceToman)}
                onSelect={() => {
                  setServiceId(item.id);
                  setDate(undefined);
                  setTime(undefined);
                  setStep("barber");
                }}
              />
            ))
          : null}

        {step === "barber" ? (
          <>
            <Choice
              selected={barberId === "any"}
              leading={
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border border-dashed border-foreground/30 text-muted-foreground"
                >
                  <UsersIcon className="size-5" />
                </span>
              }
              title={copy.anyBarber}
              subtitle={copy.anyBarberHelp}
              onSelect={() => {
                setBarberId("any");
                setDate(undefined);
                setTime(undefined);
                setStep("day");
              }}
            />
            {shop.barbers.map((item) => (
              <Choice
                key={item.id}
                selected={barberId === item.id}
                leading={
                  <span
                    aria-hidden="true"
                    className="plaque relative flex size-12 shrink-0 items-center justify-center rounded-full font-display text-xl leading-none text-foreground"
                  >
                    {monogram(text(locale, item.name))}
                  </span>
                }
                title={text(locale, item.name)}
                subtitle={text(locale, item.title)}
                onSelect={() => {
                  setBarberId(item.id);
                  setDate(undefined);
                  setTime(undefined);
                  setStep("day");
                }}
              />
            ))}
          </>
        ) : null}

        {step === "day" ? (
          loadingDays ? (
            <p className="py-6 text-base text-muted-foreground">{copy.loadingTimes}</p>
          ) : (
            days.map((item) => {
              const labels = formatDayButton(locale, item.date, item.weekday);
              const closed = item.slots.length === 0;
              const selected = date === item.date;
              return (
                <button
                  key={item.date}
                  type="button"
                  disabled={closed}
                  aria-pressed={selected}
                  aria-label={closed ? `${labels.day} ${labels.date} · ${copy.noTimes}` : undefined}
                  onClick={() => {
                    setDate(item.date);
                    setTime(undefined);
                    setStep("time");
                  }}
                  className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-[18px] border px-2 py-2.5 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : closed
                        ? "border-transparent bg-transparent text-muted-foreground/60 line-through"
                        : "border-border bg-transparent text-foreground hover:border-foreground/40"
                  }`}
                >
                  <span className="text-xs">{labels.dayShort}</span>
                  <span className="font-display text-2xl leading-none font-medium tabular-nums">{labels.dayOfMonth}</span>
                  <span className="text-xs">{labels.monthShort}</span>
                </button>
              );
            })
          )
        ) : null}

        {step === "time" ? (
          selectedDay && selectedDay.slots.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {selectedDay.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={time === slot}
                  onClick={() => {
                    setTime(slot);
                    setStep("details");
                  }}
                  className={`min-h-12 rounded-full border px-2 text-base font-medium tabular-nums transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${
                    time === slot
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-transparent text-foreground hover:border-foreground/40"
                  }`}
                >
                  {formatClock(locale, slot)}
                </button>
              ))}
            </div>
          ) : (
            <p className="py-6 text-base text-muted-foreground">{copy.noTimes}</p>
          )
        ) : null}

        {step === "details" ? (
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            {prefilled ? (
              <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                {copy.savedDetails}
                <button
                  type="button"
                  onClick={() => {
                    forgetGuest();
                    setName("");
                    setPhone("");
                    setPrefilled(false);
                  }}
                  className="inline-flex min-h-11 items-center text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  {copy.clearDetails}
                </button>
              </p>
            ) : null}
            <label className="block">
              <span className="text-base text-foreground">{copy.name}</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                name="name"
                required
                className={fieldClass}
              />
            </label>
            <label className="block">
              <span className="text-base text-foreground">{copy.phone}</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                type="tel"
                inputMode="tel"
                name="tel"
                dir="ltr"
                placeholder={copy.phonePlaceholder}
                required
                className={fieldClass}
              />
              <span className="mt-2 block text-sm text-muted-foreground">{copy.phoneHelp}</span>
            </label>
            {service ? <p className="text-sm leading-7 text-muted-foreground">{copy.payHint.replace("{price}", formatPrice(locale, service.priceToman))}</p> : null}
          </form>
        ) : null}
      </div>

      {service && step !== "service" ? (
        <dl className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-y border-border py-5 text-sm">
          <dt className="text-muted-foreground">{copy.service}</dt>
          <dd className="flex justify-between gap-3 font-medium text-foreground">
            <span className="min-w-0">
              {text(locale, service.name)}
              <span className="block text-xs font-normal text-muted-foreground">
                {formatDuration(locale, service.durationMin)}
              </span>
            </span>
            <span className="whitespace-nowrap">{formatPrice(locale, service.priceToman)}</span>
          </dd>
          {barberId ? (
            <>
              <dt className="text-muted-foreground">{copy.barber}</dt>
              <dd className="font-medium text-foreground">
                {barber ? text(locale, barber.name) : copy.anyBarber}
              </dd>
            </>
          ) : null}
          {selectedDay ? (
            <>
              <dt className="text-muted-foreground">{dictionary.booking.when}</dt>
              <dd className="font-medium text-foreground">
                {formatDayButton(locale, selectedDay.date, selectedDay.weekday).day}{" "}
                <bdi>{formatDayButton(locale, selectedDay.date, selectedDay.weekday).date}</bdi>
                {time ? ` · ${formatClock(locale, time)}` : null}
              </dd>
            </>
          ) : null}
        </dl>
      ) : null}

      {error ? (
        <p className="mt-6 text-base text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {step === "details" && !shop.payoutReady ? (
        <p className="mt-6 text-base text-muted-foreground">{copy.ibanMissing}</p>
      ) : null}

      {/* Questions people ask before paying, answered where they hesitate. */}
      {step === "details" ? (
        <section aria-labelledby="questions-h" className="mt-12">
          <h2 id="questions-h" className="eyebrow">
            {copy.questionsTitle}
          </h2>
          <div className="mt-4 border-t border-border">
            {copy.questions.map((item) => (
              <details key={item.q} className="group border-b border-border">
                <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base text-foreground [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <PlusIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-45"
                  />
                </summary>
                <p className="pb-4 text-sm leading-7 text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {/* Back and the next action stay together at the bottom on phones, in reach of a thumb. */}
      {step !== "service" ? (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-bar/90 px-6 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:mt-10 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="mx-auto flex max-w-xl gap-3">
            <Button
              size="touch"
              variant="outline"
              onClick={goBack}
              className={step === "details" && shop.payoutReady ? "shrink-0 px-5" : "flex-1"}
            >
              <BackIcon />
              {copy.back}
            </Button>
            {step === "details" && shop.payoutReady ? (
              <Button
                size="touch"
                className="flex-1"
                disabled={name.trim().length < 2 || !isMobilePhone(phone)}
                loading={submitting}
                onClick={() => void submit()}
              >
                {copy.confirm}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Choice({
  title,
  subtitle,
  leading,
  trailing,
  selected,
  disabled,
  onSelect,
}: {
  title: string;
  subtitle: string;
  leading?: ReactNode;
  trailing?: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      className={`group flex min-h-18 w-full items-center gap-4 border-b border-border py-4 text-start text-foreground transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-40 ${
        selected ? "" : "hover:bg-foreground/[0.03]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-5.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? "border-primary bg-primary text-primary-foreground"
            : "border-foreground/30 group-hover:border-foreground/60"
        }`}
      >
        {selected ? <CheckIcon className="size-3.5" strokeWidth={3} /> : null}
      </span>
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl leading-snug [overflow-wrap:anywhere]">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{subtitle}</span>
      </span>
      {trailing ? (
        <span className="shrink-0 text-base whitespace-nowrap tabular-nums">{trailing}</span>
      ) : null}
    </button>
  );
}

function toFaStep(value: number): string {
  return String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);
}

function userFacingError(error: ApiError, copy: Dictionary["book"]): string {
  if (error.status === 409) {
    return copy.taken;
  }
  if (error.code === "SHOP_IBAN_REQUIRED") {
    return copy.ibanMissing;
  }
  if (error.message.includes("mobile") || error.message.includes("0912")) {
    return copy.phoneInvalid;
  }
  return copy.submitError;
}
