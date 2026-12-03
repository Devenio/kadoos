"use client";

import { BookingCard } from "@/components/booking/booking-card";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ApiError } from "@/lib/api/client";
import { getAvailability, requestZarinpalPayment } from "@/lib/api/booking";
import { isMobilePhone } from "@/lib/phone";
import {
  formatClock,
  formatDayButton,
  formatDuration,
  formatPrice,
  text,
} from "@/lib/shop-format";
import type { Appointment, AvailabilityDay } from "@/types/booking";
import type { ShopDetail } from "@/types/shop";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Step = "service" | "barber" | "day" | "time" | "details" | "done";

const steps: Exclude<Step, "done">[] = ["service", "barber", "day", "time", "details"];

type BookingFlowProps = {
  locale: Locale;
  dictionary: Dictionary;
  shop: ShopDetail;
};

const fieldClass =
  "mt-2 h-13 w-full rounded-2xl border border-border bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function BookingFlow({ locale, dictionary, shop }: BookingFlowProps) {
  const copy = dictionary.book;
  const isPersian = locale === "fa";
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
      window.location.assign(started.redirectUrl);
    } catch (caught) {
      setError(caught instanceof ApiError ? userFacingError(caught, copy) : copy.submitError);
      setSubmitting(false);
    }
  }

  if (step === "done" && booking) {
    return (
      <section className="mx-auto w-full max-w-xl px-5 py-10 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-19 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <CheckIcon className="size-9" strokeWidth={2.6} />
          </span>
          <p className="mt-4 text-sm font-bold text-primary">{copy.doneEyebrow}</p>
          <h1 className="mt-2 font-display text-3xl text-balance text-foreground">{copy.doneTitle}</h1>
          <p className="mt-3 max-w-sm text-base leading-7 text-muted-foreground">{copy.doorHint}</p>
        </div>
        <div className="mt-8">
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
    <section className="mx-auto w-full max-w-xl px-5 py-6 sm:px-8 sm:py-10">
      <div className="flex items-center gap-3">
        <Link
          href={`/${locale}/shops/${shop.slug}`}
          aria-label={text(locale, shop.name)}
          className="flex size-11 shrink-0 items-center justify-center rounded-[14px] border border-border bg-card text-foreground transition-colors hover:border-primary/60"
        >
          <BackIcon className="size-5" />
        </Link>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{text(locale, shop.name)}</p>
          <p className="text-sm font-bold text-foreground">
            {copy.step} {isPersian ? toFaStep(stepIndex + 1) : stepIndex + 1} {copy.of}{" "}
            {isPersian ? toFaStep(steps.length) : steps.length}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {steps.map((item, index) => (
          <span
            key={item}
            className={`h-1.5 rounded-full transition-colors ${
              index <= stepIndex ? "bg-primary" : "bg-muted"
            }`}
          />
        ))}
      </div>

      <h1 className="mt-8 font-display text-3xl text-balance text-foreground sm:text-4xl">
        {copy.titles[question]}
      </h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{copy.helps[question]}</p>

      <div className={`mt-8 ${step === "day" && !loadingDays ? "grid grid-cols-3 gap-2 sm:grid-cols-4" : "space-y-3"}`}>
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
                  className={`flex min-h-18 flex-col items-center justify-center gap-0.5 rounded-[18px] border-[1.5px] px-2 py-2 transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : closed
                        ? "border-muted bg-transparent text-muted-foreground/60 line-through"
                        : "border-border bg-card text-foreground hover:border-primary/60"
                  }`}
                >
                  <span className="text-xs">{labels.day}</span>
                  <span className="text-lg font-extrabold tabular-nums">{labels.date}</span>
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
                  className={`min-h-12 rounded-xl border-[1.5px] px-2 text-base font-bold tabular-nums transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${
                    time === slot
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/60"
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
                inputMode="numeric"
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
        <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 rounded-[20px] border border-border bg-card p-4 text-sm">
          <dt className="text-muted-foreground">{copy.service}</dt>
          <dd className="flex justify-between gap-3 font-bold text-foreground">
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
              <dd className="font-bold text-foreground">
                {barber ? text(locale, barber.name) : copy.anyBarber}
              </dd>
            </>
          ) : null}
          {selectedDay ? (
            <>
              <dt className="text-muted-foreground">{dictionary.booking.when}</dt>
              <dd className="font-bold text-foreground">
                {formatDayButton(locale, selectedDay.date, selectedDay.weekday).day}{" "}
                {formatDayButton(locale, selectedDay.date, selectedDay.weekday).date}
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

      <div className="mt-10 flex flex-col gap-3">
        {step === "details" ? (
          shop.payoutReady ? (
            <Button
              size="touch"
              disabled={name.trim().length < 2 || !isMobilePhone(phone)}
              loading={submitting}
              onClick={() => void submit()}
            >
              {copy.confirm}
            </Button>
          ) : (
            <p className="text-base text-muted-foreground">{copy.ibanMissing}</p>
          )
        ) : null}
        {step !== "service" ? (
          <Button size="touch" variant="outline" onClick={goBack}>
            <BackIcon />
            {copy.back}
          </Button>
        ) : null}
      </div>
    </section>
  );
}

function Choice({
  title,
  subtitle,
  trailing,
  selected,
  disabled,
  onSelect,
}: {
  title: string;
  subtitle: string;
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
      className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-start transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-40 ${
        selected
          ? "border-primary bg-[color-mix(in_oklch,var(--card),var(--primary)_8%)] text-foreground"
          : "border-border bg-card text-foreground hover:border-primary/60"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-5.5 shrink-0 items-center justify-center rounded-[7px] border-[1.5px] ${
          selected ? "border-primary bg-primary text-primary-foreground" : "border-border"
        }`}
      >
        {selected ? <CheckIcon className="size-3.5" strokeWidth={3} /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{subtitle}</span>
      </span>
      {trailing ? (
        <span className="shrink-0 text-sm font-bold whitespace-nowrap">{trailing}</span>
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
