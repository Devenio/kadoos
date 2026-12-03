import assert from "node:assert/strict";
import { test } from "node:test";
import { forgetGuest, rememberGuest, rememberedGuest } from "./remembered-guest.ts";

function memoryStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

test("a returning customer's name and phone come back trimmed", () => {
  const store = memoryStore();
  rememberGuest({ name: "  Reza  ", phone: " 09121234567 " }, store);
  assert.deepEqual(rememberedGuest(store), { name: "Reza", phone: "09121234567" });
});

test("half-filled details are not remembered", () => {
  const store = memoryStore();
  rememberGuest({ name: "Reza", phone: "  " }, store);
  assert.equal(rememberedGuest(store), undefined);
});

test("broken or foreign values in storage are ignored, not thrown", () => {
  for (const raw of ["{", "null", "[]", '{"name":1,"phone":true}', '{"name":"Reza"}']) {
    assert.equal(rememberedGuest(memoryStore({ "kadoos-guest": raw })), undefined, raw);
  }
});

test("blocked storage never breaks the booking", () => {
  const blocked = {
    getItem: () => {
      throw new Error("SecurityError");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {
      throw new Error("SecurityError");
    },
  };
  assert.equal(rememberedGuest(blocked), undefined);
  assert.doesNotThrow(() => rememberGuest({ name: "Reza", phone: "0912" }, blocked));
  assert.doesNotThrow(() => forgetGuest(blocked));
});

test("Not you? Clear forgets the details", () => {
  const store = memoryStore();
  rememberGuest({ name: "Reza", phone: "09121234567" }, store);
  forgetGuest(store);
  assert.equal(rememberedGuest(store), undefined);
});
