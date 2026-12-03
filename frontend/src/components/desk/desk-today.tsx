"use client";

import { DeskVisit } from "@/components/desk/desk-visit";
import { deskFieldClass, useDesk } from "@/components/desk/desk-shell";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import {
  deskAppointments,
  deskBarbers,
  deskInsights,
  deskServices,
  deskWalkIn,
} from "@/lib/api/desk";
import { formatPrice, tehranYmd, text } from "@/lib/shop-format";
import type { Appointment } from "@/types/booking";
import type { DeskBarber, DeskInsights, DeskService } from "@/types/desk";
import { PlusIcon, SlidersHorizontalIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export function DeskToday() {
  const { locale, dictionary, fail, toast } = useDesk();
  const copy = dictionary.desk;
  const today = tehranYmd();
  const [rows, setRows] = useState<Appointment[]>([]);
  const [barbers, setBarbers] = useState<DeskBarber[]>([]);
  const [insights, setInsights] = useState<DeskInsights>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [barberId, setBarberId] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  const activeFilters = [q.trim(), barberId, status].filter(Boolean).length;
  const latestRef = useRef<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) {
        setLoading(true);
      }
      setError(undefined);
      try {
        const [list, team, stats] = await Promise.all([
          deskAppointments({
            date: today,
            barberId: barberId || undefined,
            status: (status || undefined) as Appointment["status"] | undefined,
            q: q || undefined,
          }),
          deskBarbers(),
          deskInsights(),
        ]);
        setRows(list);
        setBarbers(team);
        setInsights(stats);
        if (
          latestRef.current &&
          stats.latestCreatedAt &&
          stats.latestCreatedAt > latestRef.current
        ) {
          setFresh(true);
        }
        if (stats.latestCreatedAt) {
          latestRef.current = stats.latestCreatedAt;
        }
      } catch {
        setError(copy.loadError);
      } finally {
        setLoading(false);
      }
    },
    [barberId, copy.loadError, q, status, today],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    function onFocus() {
      void load(true);
    }
    const timer = window.setInterval(() => void load(true), 30_000);
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const nextUpId = useMemo(() => {
    const now = Date.now();
    return rows.find(
      (row) => row.status === "booked" && new Date(row.startsAt).getTime() >= now,
    )?.id;
  }, [rows]);

  return (
    <section className="mx-auto w-full max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-GB", {
              timeZone: "Asia/Tehran",
              weekday: "long",
              day: "numeric",
              month: "long",
            }).format(new Date())}
          </p>
          <h1 className="font-display text-3xl text-foreground">{copy.nav.today}</h1>
          {fresh ? (
            <p className="mt-2 inline-flex rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground">
              {copy.newBooking}
            </p>
          ) : null}
        </div>
        <Button size="touch" onClick={() => setWalkInOpen(true)}>
          <PlusIcon />
          {copy.walkIn}
        </Button>
      </div>

      {insights ? <InsightsStrip locale={locale} copy={copy} insights={insights} /> : null}

      {/* Phones: search and filters fold behind one button so the day's visits come first. */}
      <Button
        size="touch"
        variant="outline"
        className="mt-4 w-full sm:hidden"
        aria-expanded={filtersOpen}
        aria-controls="desk-filters"
        onClick={() => setFiltersOpen((open) => !open)}
      >
        <SlidersHorizontalIcon />
        {copy.filters}
        {activeFilters > 0 ? (
          <span className="rounded-full bg-primary px-2 text-xs font-bold text-primary-foreground tabular-nums">
            {activeFilters.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")}
          </span>
        ) : null}
      </Button>

      <div
        id="desk-filters"
        className={`mt-4 gap-3 sm:mt-6 sm:grid sm:grid-cols-3 ${filtersOpen ? "grid" : "hidden"}`}
      >
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder={copy.search}
          className={deskFieldClass()}
        />
        <select
          value={barberId}
          onChange={(event) => setBarberId(event.target.value)}
          className={deskFieldClass()}
        >
          <option value="">{copy.allBarbers}</option>
          {barbers.map((barber) => (
            <option key={barber.id} value={barber.id}>
              {text(locale, barber.name)}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={deskFieldClass()}
        >
          <option value="">{copy.allStatuses}</option>
          <option value="booked">{copy.booked}</option>
          <option value="completed">{copy.completed}</option>
          <option value="cancelled">{copy.cancelled}</option>
          <option value="no_show">{copy.noShow}</option>
          <option value="pending_payment">{copy.unpaid}</option>
        </select>
      </div>

      {error ? (
        <p className="mt-8 text-base text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-8 space-y-4">
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-10 text-base text-muted-foreground">{copy.emptyToday}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((row) => (
            <li key={row.id}>
              <DeskVisit
                locale={locale}
                copy={copy}
                appointment={row}
                nextUp={row.id === nextUpId}
                onFail={fail}
                onChange={(updated) => {
                  setRows((current) =>
                    current.map((item) => (item.id === updated.id ? updated : item)),
                  );
                }}
              />
            </li>
          ))}
        </ul>
      )}

      {walkInOpen ? (
        <WalkInSheet
          locale={locale}
          copy={copy}
          barbers={barbers.filter((item) => item.active)}
          onClose={() => setWalkInOpen(false)}
          onCreated={(appointment) => {
            setRows((current) =>
              [...current, appointment].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
            );
            setWalkInOpen(false);
            toast(copy.saved);
          }}
          onFail={fail}
        />
      ) : null}
    </section>
  );
}

function InsightsStrip({
  locale,
  copy,
  insights,
}: {
  locale: Locale;
  copy: DictionaryDesk;
  insights: DeskInsights;
}) {
  const numberLocale = locale === "fa" ? "fa-IR" : "en-US";
  const rate = Math.round(insights.last7Days.completedRate * 100).toLocaleString(numberLocale);
  const weekCount = insights.last7Days.count.toLocaleString(numberLocale);
  return (
    <div className="mt-5 grid grid-cols-4 gap-2 sm:mt-6 sm:gap-3">
      <Stat locale={locale} label={copy.booked} value={insights.today.booked} />
      <Stat locale={locale} label={copy.completed} value={insights.today.completed} />
      <Stat locale={locale} label={copy.cancelled} value={insights.today.cancelled} />
      <Stat locale={locale} label={copy.noShow} value={insights.today.noShow} />
      {/* The week's summary is for a calm look on a bigger screen; phones keep the day. */}
      <p className="col-span-4 hidden text-sm text-muted-foreground sm:block">
        {copy.insightsWeek}: {weekCount} · {rate}{locale === "fa" ? "٪" : "%"} {copy.insightsCompleted}
        {insights.last7Days.shopShareToman
          ? ` · ${formatPrice(locale, insights.last7Days.shopShareToman)} ${copy.insightsCollected}`
          : ""}
        {insights.last7Days.topService
          ? ` · ${copy.insightsTop}: ${text(locale, insights.last7Days.topService.name)}`
          : ""}
      </p>
    </div>
  );
}

function Stat({ locale, label, value }: { locale: Locale; label: string; value: number }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-border bg-card px-2 py-2 text-center sm:rounded-[18px] sm:px-4 sm:py-4 sm:text-start">
      <p className="truncate text-xs text-muted-foreground sm:text-sm">{label}</p>
      <p className="mt-0.5 text-xl font-extrabold tabular-nums text-foreground sm:mt-1 sm:text-3xl">
        {value.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")}
      </p>
    </div>
  );
}

type DictionaryDesk = ReturnType<typeof useDesk>["dictionary"]["desk"];

function WalkInSheet({
  locale,
  copy,
  barbers,
  onClose,
  onCreated,
  onFail,
}: {
  locale: Locale;
  copy: DictionaryDesk;
  barbers: DeskBarber[];
  onClose: () => void;
  onCreated: (appointment: Appointment) => void;
  onFail: () => void;
}) {
  const [services, setServices] = useState<DeskService[]>([]);
  const [serviceId, setServiceId] = useState("");
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? "");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [when, setWhen] = useState<"now" | "next">("now");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void deskServices().then((rows) => {
      const active = rows.filter((item) => item.active);
      setServices(active);
      setServiceId(active[0]?.id ?? "");
    });
  }, []);

  return (
    <div className="fixed inset-0 z-30">
      <button type="button" className="absolute inset-0 bg-foreground/20" onClick={onClose} />
      <form
        className="absolute inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl border-t border-border bg-background px-5 py-6 sm:inset-auto sm:start-1/2 sm:top-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          void deskWalkIn({
            serviceId,
            barberId,
            customerName: name,
            customerPhone: phone,
            when,
          })
            .then(onCreated)
            .catch(onFail)
            .finally(() => setBusy(false));
        }}
      >
        <h2 className="font-display text-2xl">{copy.walkInTitle}</h2>
        <label className="mt-5 block">
          <span>{copy.name}</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={deskFieldClass()}
          />
        </label>
        <label className="mt-4 block">
          <span>{copy.phone}</span>
          <input
            required
            dir="ltr"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className={deskFieldClass()}
          />
        </label>
        <label className="mt-4 block">
          <span>{copy.nav.services}</span>
          <select
            value={serviceId}
            onChange={(event) => setServiceId(event.target.value)}
            className={deskFieldClass()}
          >
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {text(locale, service.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block">
          <span>{copy.nav.barbers}</span>
          <select
            value={barberId}
            onChange={(event) => setBarberId(event.target.value)}
            className={deskFieldClass()}
          >
            {barbers.map((barber) => (
              <option key={barber.id} value={barber.id}>
                {text(locale, barber.name)}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            type="button"
            size="touch"
            variant={when === "now" ? "default" : "outline"}
            onClick={() => setWhen("now")}
          >
            {copy.walkInNow}
          </Button>
          <Button
            type="button"
            size="touch"
            variant={when === "next" ? "default" : "outline"}
            onClick={() => setWhen("next")}
          >
            {copy.walkInNext}
          </Button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button size="touch" type="submit" loading={busy}>
            {copy.save}
          </Button>
          <Button size="touch" type="button" variant="outline" onClick={onClose}>
            {copy.cancel}
          </Button>
        </div>
      </form>
    </div>
  );
}
