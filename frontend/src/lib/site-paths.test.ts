import { test } from "node:test";
import assert from "node:assert/strict";
import { activeTab, isFocusedPage, isShopPage, showsBottomTabs } from "./site-paths.ts";

test("the phone tab bar steps aside where a page has its own bottom bar", () => {
  for (const path of ["/fa", "/en/", "/fa/shops", "/fa/booking", "/en/pay/callback"]) {
    assert.equal(showsBottomTabs(path), true, path);
  }
  for (const path of ["/fa/shops/classic-vanak", "/fa/shops/classic-vanak/book", "/en/desk", "/en/desk/calendar"]) {
    assert.equal(showsBottomTabs(path), false, path);
  }
});

test("each page lights the right phone tab", () => {
  assert.equal(activeTab("/fa"), "home");
  assert.equal(activeTab("/en/"), "home");
  assert.equal(activeTab("/fa/shops"), "shops");
  assert.equal(activeTab("/fa/booking"), "booking");
  assert.equal(activeTab("/fa/booking/"), "booking");
  assert.equal(activeTab("/fa/shopsy"), undefined);
  assert.equal(activeTab("/en/pay/callback"), undefined);
});

test("booking and the desk hide the site header and footer", () => {
  assert.equal(isFocusedPage("/fa/shops/classic-vanak/book"), true);
  assert.equal(isFocusedPage("/en/desk"), true);
  assert.equal(isFocusedPage("/en/desk/calendar"), true);
  assert.equal(isFocusedPage("/fa/shops/classic-vanak"), false);
  assert.equal(isFocusedPage("/fa/shops"), false);
  assert.equal(isFocusedPage("/fa/booking"), false);
  assert.equal(isFocusedPage("/fa/shops/desk-cafe"), false);
});

test("a shop whose slug is \"desk\" keeps the site header and footer", () => {
  assert.equal(isFocusedPage("/fa/shops/desk"), false);
  assert.equal(isFocusedPage("/fa/shops/desk/book"), true);
  assert.equal(isFocusedPage("/fa/desktop"), false);
});

test("a shop's own pages drop the header's book button, which opens the shop list", () => {
  assert.equal(isShopPage("/fa/shops/classic-vanak"), true);
  assert.equal(isShopPage("/fa/shops/classic-vanak/book"), true);
  assert.equal(isShopPage("/fa/shops"), false);
  assert.equal(isShopPage("/fa/shops/"), false);
  assert.equal(isShopPage("/fa"), false);
});
