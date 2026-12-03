"use client";

import { isFocusedPage, isShopPage } from "@/lib/site-paths";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Read on the client too, because the locale layout doesn't re-render when a link moves
// between its pages.

/** Hides the site header or footer on pages that bring their own chrome. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return isFocusedPage(usePathname() ?? "") ? null : children;
}

/** Hides what it wraps on a single shop's pages. */
export function HideOnShopPage({ children }: { children: ReactNode }) {
  return isShopPage(usePathname() ?? "") ? null : children;
}
