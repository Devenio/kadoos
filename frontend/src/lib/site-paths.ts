/**
 * Pages that bring their own chrome: the barber's desk has its shell, and booking is one
 * short task, so neither shows the site header and footer.
 */
export function isFocusedPage(pathname: string): boolean {
  // The desk is the segment right after the locale, so a shop whose slug is "desk" isn't it.
  return /^\/[^/]+\/desk(\/|$)/.test(pathname) || /\/shops\/[^/]+\/book(\/|$)/.test(pathname);
}

/** A single shop's pages, which carry their own "book this shop" button. */
export function isShopPage(pathname: string): boolean {
  return /\/shops\/[^/]+(\/|$)/.test(pathname);
}

export type TabId = "home" | "shops" | "booking";

/** The phone tab bar shows everywhere except pages with their own bottom bar or shell. */
export function showsBottomTabs(pathname: string): boolean {
  return !isFocusedPage(pathname) && !isShopPage(pathname);
}

/** Which phone tab a page belongs to, if any. */
export function activeTab(pathname: string): TabId | undefined {
  const rest = pathname.replace(/^\/[^/]+/, "").replace(/\/+$/, "");
  if (rest === "") return "home";
  if (/^\/shops(\/|$)/.test(rest)) return "shops";
  if (/^\/booking(\/|$)/.test(rest)) return "booking";
  return undefined;
}
