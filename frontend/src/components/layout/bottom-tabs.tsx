"use client";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { activeTab, showsBottomTabs, type TabId } from "@/lib/site-paths";
import { cn } from "@/lib/utils";
import { HomeIcon, ScissorsIcon, TicketIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The phone's main navigation, at the bottom in reach of a thumb, as Iranian shopping apps
 * do. Pages with their own bottom bar (a shop, booking, the desk) go without it.
 */
export function BottomTabs({ locale, nav }: { locale: Locale; nav: Dictionary["nav"] }) {
  const pathname = usePathname() ?? "";
  if (!showsBottomTabs(pathname)) {
    return null;
  }
  const current = activeTab(pathname);
  const tabs: { id: TabId; href: string; label: string; Icon: LucideIcon }[] = [
    { id: "home", href: `/${locale}`, label: nav.home, Icon: HomeIcon },
    { id: "shops", href: `/${locale}/shops`, label: nav.shops, Icon: ScissorsIcon },
    { id: "booking", href: `/${locale}/booking`, label: nav.booking, Icon: TicketIcon },
  ];

  return (
    <>
      {/* Keeps the footer's last line clear of the bar. */}
      <div aria-hidden="true" className="h-[calc(4.25rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label={nav.tabs}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bar/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-3">
          {tabs.map(({ id, href, label, Icon }) => {
            const selected = current === id;
            return (
              <li key={id}>
                <Link
                  href={href}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "flex min-h-[4.25rem] flex-col items-center justify-center gap-1 text-xs transition-colors",
                    selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-5.5" strokeWidth={selected ? 2 : 1.5} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
