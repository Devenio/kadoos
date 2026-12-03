import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";

type HowItWorksProps = {
  locale: Locale;
  dictionary: Dictionary["howItWorks"];
};

export function HowItWorks({ locale, dictionary }: HowItWorksProps) {
  const isPersian = locale === "fa";

  return (
    <section id="how-it-works" className="scroll-mt-24 border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:px-8 sm:py-28">
        <p className="eyebrow">{dictionary.eyebrow}</p>
        <h2
          className={cn(
            "mt-6 max-w-xl font-display text-balance text-foreground",
            isPersian ? "text-5xl leading-[1.3] sm:text-6xl" : "text-5xl leading-[1.05] font-medium sm:text-6xl",
          )}
        >
          {dictionary.title}
        </h2>
        <ol className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-12">
          {dictionary.steps.map((step) => (
            <li key={step.number} className="border-t border-border pt-7">
              <p
                className="font-display text-4xl leading-none text-muted-foreground tabular-nums"
                dir="ltr"
              >
                {step.number}
              </p>
              <h3 className="mt-6 text-lg font-medium text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
