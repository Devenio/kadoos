import type { Locale } from "@/i18n/config";
import type { LocalizedText, ShopHours } from "@/types/shop";

const weekdayOrder = [6, 0, 1, 2, 3, 4, 5] as const;

const weekdayNames: Record<Locale, Record<number, string>> = {
  en: {
    0: "Sunday",
    1: "Monday",
    2: "Tuesday",
    3: "Wednesday",
    4: "Thursday",
    5: "Friday",
    6: "Saturday",
  },
  fa: {
    0: "یکشنبه",
    1: "دوشنبه",
    2: "سه‌شنبه",
    3: "چهارشنبه",
    4: "پنجشنبه",
    5: "جمعه",
    6: "شنبه",
  },
};

export function text(locale: Locale, value: LocalizedText): string {
  return value[locale];
}

export function formatPrice(locale: Locale, toman: number): string {
  if (locale === "fa") {
    return `${toman.toLocaleString("fa-IR")} تومان`;
  }
  return `${toman.toLocaleString("en-US")} toman`;
}

export function formatDuration(locale: Locale, minutes: number): string {
  if (locale === "fa") {
    return `${minutes.toLocaleString("fa-IR")} دقیقه`;
  }
  return `${minutes} min`;
}

export function formatClock(locale: Locale, value: string | null): string {
  if (!value) {
    return "";
  }
  return locale === "fa" ? toFaDigits(value) : value;
}

export function place(locale: Locale, neighborhood: LocalizedText, city: LocalizedText): string {
  const sep = locale === "fa" ? "، " : ", ";
  return `${text(locale, neighborhood)}${sep}${text(locale, city)}`;
}

export function weekdayLabel(locale: Locale, weekday: number): string {
  return weekdayNames[locale][weekday] ?? "";
}

export function orderedHours(hours: ShopHours[]): ShopHours[] {
  return [...hours].sort(
    (a, b) => weekdayOrder.indexOf(a.weekday as (typeof weekdayOrder)[number]) -
      weekdayOrder.indexOf(b.weekday as (typeof weekdayOrder)[number]),
  );
}

export function hoursLabel(locale: Locale, hours: ShopHours): string {
  if (hours.closed) {
    return locale === "fa" ? "تعطیل" : "Closed";
  }
  // A dash between two numbers flips in right-to-left text ("22–10"), so Persian says «تا».
  const separator = locale === "fa" ? " تا " : "–";
  return `${formatClock(locale, hours.opensAt)}${separator}${formatClock(locale, hours.closesAt)}`;
}

export function formatAppointmentWhen(locale: Locale, iso: string): string {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    timeZone: "Asia/Tehran",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

/**
 * A calendar day's labels in the reader's own calendar: Solar Hijri in Persian («۱۲ آذر»),
 * Gregorian in English ("3 December"). `dayOfMonth`, `dayShort` and `monthShort` are for
 * narrow tiles that stack them ("Wed · 3 · Dec"); Persian names are short enough as they are.
 */
export function formatDayButton(
  locale: Locale,
  ymd: string,
  weekday: number,
): { day: string; date: string; dayOfMonth: string; dayShort: string; monthShort: string } {
  const [year, month, date] = ymd.split("-").map(Number);
  // Noon UTC, formatted in UTC, so no time zone can move the date.
  const at = new Date(Date.UTC(year, month - 1, date, 12));
  if (Number.isNaN(at.getTime())) {
    // A malformed date from the API shows as sent instead of crashing the page.
    const day = weekdayLabel(locale, weekday);
    return { day, date: ymd, dayOfMonth: ymd, dayShort: day, monthShort: "" };
  }
  const parts = (monthStyle: "long" | "short") =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
      timeZone: "UTC",
      day: "numeric",
      month: monthStyle,
    }).formatToParts(at);
  const long = parts("long");
  const dayOfMonth = long.find((part) => part.type === "day")?.value ?? "";
  const monthName = long.find((part) => part.type === "month")?.value ?? "";
  const day = weekdayLabel(locale, weekday);
  return {
    day,
    date: `${dayOfMonth} ${monthName}`,
    dayOfMonth,
    dayShort: locale === "fa" ? day : day.slice(0, 3),
    monthShort:
      locale === "fa"
        ? monthName
        : (parts("short").find((part) => part.type === "month")?.value ?? monthName),
  };
}

/** A range of two days, e.g. «۱۲ آذر تا ۱۸ آذر» or "3 December – 9 December". */
export function formatDayRange(locale: Locale, fromYmd: string, toYmd: string): string {
  const from = formatDayButton(locale, fromYmd, weekdayFromYmd(fromYmd)).date;
  const to = formatDayButton(locale, toYmd, weekdayFromYmd(toYmd)).date;
  return locale === "fa" ? `${from} تا ${to}` : `${from} – ${to}`;
}

export function toFaDigits(value: string): string {
  return value.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] ?? digit);
}

export function formatPhone(locale: Locale, phone: string): string {
  return locale === "fa" ? toFaDigits(phone) : phone;
}

export function formatAppointmentClock(locale: Locale, iso: string): string {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
    timeZone: "Asia/Tehran",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export function tehranYmd(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftYmd(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function mapUrl(lat: number, lng: number): string {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;
}

export function weekdayFromYmd(ymd: string): number {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function startOfTehranWeek(ymd: string): string {
  const daysSinceSaturday = (weekdayFromYmd(ymd) + 1) % 7;
  return shiftYmd(ymd, -daysSinceSaturday);
}

/** The letter shown on a shop or barber tile when there is no photo. */
export function monogram(name: string): string {
  // Skip a generic "barbershop" prefix, then take the first letter or digit, so invisible
  // marks pasted with Persian text (RLM, ZWNJ, BOM) or punctuation never become the tile.
  const cleaned = name.replace(/^[^\p{L}\p{N}]*(آرایشگاه|باربرشاپ|the)[^\p{L}\p{N}]+/iu, "");
  const first = cleaned.match(/[\p{L}\p{N}]/u)?.[0] ?? "";
  return Array.from(first.toUpperCase())[0] ?? "";
}

export function barberTone(id: string): string {
  let hash = 0;
  for (const char of id) {
    hash = (hash + char.charCodeAt(0) * 13) % 6;
  }
  const hues = [45, 220, 150, 20, 280, 80];
  return `oklch(0.52 0.08 ${hues[hash] ?? 45})`;
}
