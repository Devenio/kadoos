"use client";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { downloadBookingCalendar } from "@/lib/calendar";
import { formatAppointmentWhen, mapUrl, text } from "@/lib/shop-format";
import type { Appointment } from "@/types/booking";
import { CalendarPlusIcon } from "lucide-react";
import { useState } from "react";

type BookingCardProps = {
  locale: Locale;
  dictionary: Dictionary;
  booking: Appointment;
  cancelPhone?: string;
  onCancel?: (booking: Appointment) => Promise<void>;
};

export function BookingCard({
  locale,
  dictionary,
  booking,
  cancelPhone,
  onCancel,
}: BookingCardProps) {
  const copy = dictionary.booking;
  const bookCopy = dictionary.book;
  const [copied, setCopied] = useState(false);
  const [askCancel, setAskCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const address = text(locale, booking.shop.address);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(booking.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <article>
      <div className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{statusLabel(copy, booking.status)}</p>
            <p className="mt-1 text-2xl leading-snug font-extrabold text-balance text-foreground">
              {formatAppointmentWhen(locale, booking.startsAt)}
            </p>
          </div>
          <div className="flex flex-col items-center rounded-xl bg-background px-3 py-1.5">
            <span className="text-xs text-muted-foreground">{bookCopy.codeHint}</span>
            <span className="font-mono text-xl font-bold tracking-[0.2em] text-foreground" dir="ltr">
              {booking.code}
            </span>
          </div>
        </div>
        <div className="mx-5 border-t-2 border-dashed border-border" />
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 p-5 text-base">
          <dt className="text-muted-foreground">{copy.shop}</dt>
          <dd className="font-bold text-foreground">{text(locale, booking.shop.name)}</dd>
          <dt className="text-muted-foreground">{copy.barber}</dt>
          <dd className="font-bold text-foreground">{text(locale, booking.barber.name)}</dd>
          <dt className="text-muted-foreground">{copy.service}</dt>
          <dd className="font-bold text-foreground">{text(locale, booking.service.name)}</dd>
          {booking.payment?.status === "paid" ? (
            <>
              <dt className="text-muted-foreground">{bookCopy.paid}</dt>
              <dd className="text-foreground">
                {booking.payment.refId
                  ? `${bookCopy.refId} ${booking.payment.refId}`
                  : bookCopy.paid}
              </dd>
            </>
          ) : null}
          {address ? (
            <>
              <dt className="text-muted-foreground">{copy.address}</dt>
              <dd className="leading-7 text-foreground">{address}</dd>
            </>
          ) : null}
        </dl>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <Button size="touch" onClick={() => downloadBookingCalendar(locale, booking)}>
          <CalendarPlusIcon />
          {copy.saveCalendar}
        </Button>
        <Button size="touch" variant="outline" onClick={() => void copyCode()}>
          {copied ? copy.copied : copy.copyCode}
        </Button>
        {booking.shop.lat !== 0 ? (
          <Button asChild size="touch" variant="outline">
            <a href={mapUrl(booking.shop.lat, booking.shop.lng)} target="_blank" rel="noreferrer">
              {dictionary.shops.map}
            </a>
          </Button>
        ) : null}
      </div>
      {booking.status === "booked" && onCancel ? (
        askCancel ? (
          <div className="mt-8 flex flex-col gap-3">
            <p className="text-base text-foreground">{copy.cancelAsk}</p>
            <Button
              size="touch"
              variant="destructive"
              loading={cancelling}
              onClick={() => {
                setCancelling(true);
                void onCancel(booking)
                  .then(() => setAskCancel(false))
                  .finally(() => setCancelling(false));
              }}
            >
              {copy.cancelYes}
            </Button>
            <Button size="touch" variant="outline" onClick={() => setAskCancel(false)}>
              {copy.cancelNo}
            </Button>
          </div>
        ) : (
          <Button className="mt-8" size="touch" variant="outline" onClick={() => setAskCancel(true)}>
            {copy.cancel}
          </Button>
        )
      ) : null}
      {cancelPhone ? <span className="sr-only">{cancelPhone}</span> : null}
    </article>
  );
}

function statusLabel(copy: Dictionary["booking"], status: Appointment["status"]): string {
  if (status === "cancelled") return copy.cancelled;
  if (status === "completed") return copy.completed;
  if (status === "pending_payment") return copy.pendingPayment;
  if (status === "no_show") return copy.noShow;
  return copy.booked;
}
