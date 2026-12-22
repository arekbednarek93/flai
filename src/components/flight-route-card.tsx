"use client";

import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { scheduleForAirports } from "@/lib/flight-schedule";
import { formatEta, routeProgress } from "@/lib/flight-progress";
import { formatDistanceNm } from "@/lib/units";
import type { Aircraft, FlightRoute, UnitSystem } from "@/types/flight";

interface FlightRouteCardProps {
  aircraft: Aircraft;
  route: FlightRoute | null;
  loading: boolean;
  units: UnitSystem;
}

export function FlightRouteCard({ aircraft, route, loading, units }: FlightRouteCardProps) {
  const { locale, t } = useI18n();

  if (!route) {
    return (
      <section className="sp-section mb-3">
        <p className="sp-kicker">{t("route")}</p>
        <p className="mt-2 text-sm text-slate-400">
          {loading ? t("lookingUpRoute") : t("noRoute")}
        </p>
      </section>
    );
  }

  const progress = routeProgress(route, aircraft.lat, aircraft.lon, aircraft.groundSpeedKt);
  const schedule = scheduleForAirports(
    route.schedule,
    route.origin.iata ?? route.origin.icao,
    route.destination.iata ?? route.destination.icao,
  );

  return (
    <section className="sp-section mb-3">
      <p className="sp-kicker">{t("route")}</p>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div>
          <p className="text-[10px] tracking-[0.16em] text-emerald-300 uppercase">{t("dep")}</p>
          <p className="text-xl font-semibold tracking-wide text-white">
            {route.origin.iata ?? route.origin.icao}
          </p>
          <p className="truncate text-xs text-slate-400">{route.origin.city ?? route.origin.name}</p>
          <p className="mt-1 font-mono text-sm text-emerald-100">{schedule?.departure ?? "—"}</p>
        </div>
        <span className="rounded-full border border-cyan-300/20 px-2 py-1 text-cyan-300">→</span>
        <div className="text-right">
          <p className="text-[10px] tracking-[0.16em] text-sky-300 uppercase">{t("arr")}</p>
          <p className="text-xl font-semibold tracking-wide text-white">
            {route.destination.iata ?? route.destination.icao}
          </p>
          <p className="truncate text-xs text-slate-400">
            {route.destination.city ?? route.destination.name}
          </p>
          <p className="mt-1 font-mono text-sm text-sky-100">{schedule?.arrival ?? "—"}</p>
        </div>
      </div>
      {schedule ? <p className="mt-2 text-[11px] text-slate-500">{t("scheduleLocal")}</p> : null}
      {route.airlineName || route.callsignIata ? (
        <p className="mt-2 text-xs text-slate-300">
          {[route.airlineName, route.callsignIata].filter(Boolean).join(" · ")}
        </p>
      ) : null}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="sp-progress h-full rounded-full bg-cyan-300"
          style={{ width: `${Math.round(progress.percent * 100)}%` }}
        />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div className="sp-metric">
          <dt>{t("flown")}</dt>
          <dd>
            <UnitValue>{formatDistanceNm(progress.flownNm, units, locale)}</UnitValue>
          </dd>
        </div>
        <div className="sp-metric">
          <dt>{t("remaining")}</dt>
          <dd>
            <UnitValue>{formatDistanceNm(progress.remainingNm, units, locale)}</UnitValue>
          </dd>
        </div>
        <div className="sp-metric">
          <dt>{t("eta")}</dt>
          <dd>{formatEta(progress.etaMinutes, locale)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[11px] leading-5 text-slate-500">{t("routeHint")}</p>
      <button
        type="button"
        className="sp-btn mt-3 w-full"
        onClick={() => {
          window.dispatchEvent(new CustomEvent("flai:fit-route", { detail: route }));
        }}
      >
        {t("showFullRoute")}
      </button>
    </section>
  );
}
