/**
 * The name and phone from the last booking on this device, so a returning customer
 * doesn't type them again. Kept only in this browser, beside the bookings it already keeps.
 */
export type Guest = { name: string; phone: string };

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const key = "kadoos-guest";

function browserStore(): Store | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function rememberedGuest(store: Store | undefined = browserStore()): Guest | undefined {
  try {
    const raw = store?.getItem(key);
    if (!raw) {
      return undefined;
    }
    const parsed = JSON.parse(raw) as Partial<Guest> | null;
    const name = typeof parsed?.name === "string" ? parsed.name.trim().slice(0, 80) : "";
    const phone = typeof parsed?.phone === "string" ? parsed.phone.trim().slice(0, 20) : "";
    return name && phone ? { name, phone } : undefined;
  } catch {
    return undefined;
  }
}

export function rememberGuest(guest: Guest, store: Store | undefined = browserStore()): void {
  const name = guest.name.trim();
  const phone = guest.phone.trim();
  if (!name || !phone) {
    return;
  }
  try {
    store?.setItem(key, JSON.stringify({ name, phone }));
  } catch {
    // Storage full or blocked: the customer just types it next time.
  }
}

export function forgetGuest(store: Store | undefined = browserStore()): void {
  try {
    store?.removeItem(key);
  } catch {
    // Nothing to clear.
  }
}
