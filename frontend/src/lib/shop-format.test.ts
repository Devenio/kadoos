// Run with: npm test (node:test; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatClock, hoursLabel, monogram } from "./shop-format.ts";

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
