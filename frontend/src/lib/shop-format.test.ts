// Run with: npm test (node:test; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatClock, formatDayButton, formatDayRange, hoursLabel, monogram } from "./shop-format.ts";

test("formatDayButton shows Persian readers the Solar Hijri date, not «۱۲ / ۳»", () => {
  // 3 December 2026 is 12 Azar 1405; the old label was the Gregorian month/day in Persian digits.
  const fa = formatDayButton("fa", "2026-12-03", 4);
  assert.equal(fa.date, "۱۲ آذر");
  assert.equal(fa.dayOfMonth, "۱۲");
  assert.equal(fa.monthShort, "آذر");
  assert.equal(fa.day, "پنجشنبه");
  assert.equal(fa.dayShort, "پنجشنبه");
  assert.equal(formatDayButton("fa", "2027-03-21", 0).date, "۱ فروردین");
  assert.equal(formatDayButton("en", "2026-12-03", 4).date, "3 December");
});

test("formatDayButton gives English tiles short names that fit a narrow tile", () => {
  const en = formatDayButton("en", "2026-09-02", 3);
  assert.equal(en.day, "Wednesday");
  assert.equal(en.dayShort, "Wed");
  assert.equal(en.monthShort, "Sept");
  assert.equal(en.date, "2 September");
});

test("formatDayButton keeps the date whatever the time zone", () => {
  assert.equal(formatDayButton("en", "2026-01-01", 4).date, "1 January");
  assert.equal(formatDayButton("en", "2026-12-31", 4).date, "31 December");
});

test("formatDayButton survives a malformed date instead of throwing", () => {
  assert.equal(formatDayButton("fa", "", 0).date, "");
  assert.equal(formatDayButton("en", "nope", 0).date, "nope");
  assert.equal(formatDayRange("fa", "nope", "2026-12-05"), "nope تا ۱۴ آذر");
});

test("formatDayRange words a week in each language", () => {
  assert.equal(formatDayRange("fa", "2026-12-05", "2026-12-11"), "۱۴ آذر تا ۲۰ آذر");
  assert.equal(formatDayRange("en", "2026-12-05", "2026-12-11"), "5 December – 11 December");
});

test("monogram skips invisible marks and punctuation pasted before a name", () => {
  assert.equal(monogram("‌"), "");
  assert.equal(monogram("‏کلاسیک"), "ک");
  assert.equal(monogram("﻿‌The Barber"), "B");
  assert.equal(monogram("--ونک"), "و");
  assert.equal(monogram("🔥 Fade House"), "F");
});

test("monogram drops the generic shop prefix and stays one character", () => {
  assert.equal(monogram("باربرشاپ کلاسیک ونک"), "ک");
  assert.equal(monogram("آرایشگاه استاد"), "ا");
  assert.equal(monogram("the gentleman"), "G");
  assert.equal(monogram("ßar"), "S");
  assert.equal(monogram(""), "");
});

test("hoursLabel says «تا» in Persian so the range doesn't flip right-to-left", () => {
  const open = { weekday: 1, closed: false, opensAt: "10:00", closesAt: "22:00" };
  assert.equal(hoursLabel("fa", open), `${formatClock("fa", "10:00")} تا ${formatClock("fa", "22:00")}`);
  assert.equal(hoursLabel("en", open), "10:00–22:00");
  assert.equal(hoursLabel("fa", { ...open, closed: true, opensAt: null, closesAt: null }), "تعطیل");
});
