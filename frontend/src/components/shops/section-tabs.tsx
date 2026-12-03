"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type Section = { id: string; label: string };

/**
 * A row of links to the page's sections that stays under the header while scrolling and
 * marks the section being read. Phones only: from lg the page shows them side by side.
 */
export function SectionTabs({ sections, label }: { sections: Section[]; label: string }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => node !== null);
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      // A band just under the header and these tabs: the section crossing it is the one read.
      { rootMargin: "-140px 0px -55% 0px" },
    );
    for (const target of targets) {
      observer.observe(target);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav
      aria-label={label}
      className="sticky top-[var(--header-h)] z-10 -mx-6 mt-14 border-b border-border bg-background/90 px-6 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden"
    >
      <ul className="flex gap-6 overflow-x-auto [scrollbar-width:none]">
        {sections.map((section) => (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "true" : undefined}
              onClick={() => setActive(section.id)}
              className={cn(
                "relative inline-flex min-h-12 items-center text-sm transition-colors",
                active === section.id
                  ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
