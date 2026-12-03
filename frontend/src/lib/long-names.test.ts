import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// A shop, service or barber name with one long unbroken word (a URL-like name, or a Persian
// name joined with ZWNJ) widened the page past a phone's screen. Every element that shows such
// a name must be allowed to wrap anywhere.
const wrap = "[overflow-wrap:anywhere]";

function source(path: string): string {
  return readFileSync(new URL(`../components/${path}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
}

/** The opening tag of the element whose content starts at `marker` (searching back for `tag`). */
function tagBefore(text: string, marker: string, tag: string): string {
  const at = text.indexOf(marker);
  assert.notEqual(at, -1, `${marker} not found`);
  return text.slice(text.lastIndexOf(tag, at), at);
}

/** The first <tag>…</tag> in the source. */
function element(text: string, tag: string): string {
  const start = text.indexOf(`<${tag}`);
  assert.notEqual(start, -1, `<${tag}> not found`);
  return text.slice(start, text.indexOf(`</${tag}>`, start));
}

test("the shop page wraps long shop, service and barber names", () => {
  const text = source("shops/shop-profile.tsx");
  assert.ok(element(text, "h1").includes(wrap), "shop name");
  assert.ok(tagBefore(text, "{text(locale, service.name)}", "<span").includes(wrap), "service name");
  assert.ok(tagBefore(text, "{barberName}</span>", "<span").includes(wrap), "barber name");
});

test("the shop list and the booking choices wrap long names", () => {
  const list = source("shops/shop-directory.tsx");
  assert.ok(element(list, "h2").includes(wrap), "shop list name");
  const flow = source("booking/booking-flow.tsx");
  assert.ok(tagBefore(flow, "{title}</span>", "<span").includes(wrap), "choice title");
});
