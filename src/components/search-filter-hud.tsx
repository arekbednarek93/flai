"use client";

import { RefreshCw, Search } from "lucide-react";
import { FlaiLogo } from "@/components/flai-logo";
import { LanguageSwitch } from "@/components/language-switch";
import { TrafficFilterBar } from "@/components/traffic-filter-bar";
import { UnitValue } from "@/components/unit-value";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { searchAircraft } from "@/lib/filters";
import { formatAltitude } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft } from "@/types/flight";

interface SearchFilterHudProps {
  aircraft: Aircraft[];
  onRefresh: () => void;
  refreshing: boolean;
  onFindFlight: (query: string) => void;
  findingFlight: boolean;
  findError: string | null;
  myFlight: string | null;
  onOpenMyFlight: () => void;
}

export function SearchFilterHud({
  aircraft,
  onRefresh,
  refreshing,
  onFindFlight,
  findingFlight,
  findError,
  myFlight,
  onOpenMyFlight,
}: SearchFilterHudProps) {
  const { locale, t } = useI18n();
  const filters = useRadarStore((state) => state.filters);
  const setQuery = useRadarStore((state) => state.setQuery);
  const setAltitudeRange = useRadarStore((state) => state.setAltitudeRange);
  const units = useRadarStore((state) => state.units);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const panelOpen = usePanelPresence();
  const results = searchAircraft(aircraft, filters.query);

  return (
    <header
      className={`sp-hud pointer-events-none absolute inset-x-0 top-0 z-20 p-2 pt-[max(0.5rem,var(--sp-safe-top))] sm:p-3 ${
        panelOpen ? "lg:pr-[400px]" : ""
      }`}
    >
      <div className="sp-panel pointer-events-auto mx-auto flex max-w-5xl flex-col gap-3 rounded-[1.35rem] p-3">
        <div className="flex items-center justify-between gap-3">
          <FlaiLogo kicker={t("liveRadar")} />
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitch />
            <button
              type="button"
              className="sp-icon-btn"
              aria-label={t("refreshFlights")}
              onClick={onRefresh}
            >
              <RefreshCw aria-hidden="true" size={16} className={refreshing ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <search>
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              onFindFlight(filters.query);
            }}
          >
            <label className="relative min-w-0 flex-1" htmlFor="flight-search">
              <span className="sr-only">{t("searchLabel")}</span>
              <Search
                aria-hidden="true"
                size={16}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-cyan-200/70"
              />
              <input
                id="flight-search"
                name="q"
                type="search"
                value={filters.query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchPlaceholder")}
                autoComplete="off"
                className="sp-input"
              />
            </label>
            <button type="submit" className="sp-btn shrink-0" disabled={findingFlight}>
              {findingFlight ? t("findingFlight") : t("findFlight")}
            </button>
          </form>
          {findError ? <p className="mt-2 text-xs text-rose-300">{findError}</p> : null}
          {myFlight ? (
            <button type="button" className="sp-chip mt-2" onClick={onOpenMyFlight}>
              {t("openMyFlight")}: {myFlight}
            </button>
          ) : null}
        </search>

        {results.length > 0 ? (
          <ul className="sp-results sp-scroll max-h-40 overflow-y-auto rounded-2xl border border-cyan-300/10 bg-slate-950/70 text-sm">
            {results.map((item) => (
              <li key={item.hex}>
                <button
                  type="button"
                  className="sp-result flex w-full items-center justify-between px-3 py-2.5 text-left text-slate-100 hover:bg-cyan-300/10"
                  onClick={() => {
                    selectAircraft(item.hex);
                    setQuery("");
                  }}
                >
                  <span className="font-medium">{item.callsign ?? item.hex.toUpperCase()}</span>
                  <span className="font-mono text-xs text-slate-400">
                    {item.registration ?? item.typeCode ?? item.hex}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <TrafficFilterBar />

        <details className="sp-filter rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-2 text-xs text-slate-300">
          <summary className="cursor-pointer select-none font-medium text-slate-200">
            {t("altitudeFilter")}
          </summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span>
                {t("minAltitude")} (
                <UnitValue>{formatAltitude(filters.minAltFt, units, locale)}</UnitValue>)
              </span>
              <input
                className="sp-range"
                type="range"
                min={0}
                max={50000}
                step={500}
                value={filters.minAltFt}
                onChange={(event) =>
                  setAltitudeRange(Number(event.target.value), filters.maxAltFt)
                }
              />
            </label>
            <label className="flex flex-col gap-2">
              <span>
                {t("maxAltitude")} (
                <UnitValue>{formatAltitude(filters.maxAltFt, units, locale)}</UnitValue>)
              </span>
              <input
                className="sp-range"
                type="range"
                min={0}
                max={50000}
                step={500}
                value={filters.maxAltFt}
                onChange={(event) =>
                  setAltitudeRange(filters.minAltFt, Number(event.target.value))
                }
              />
            </label>
          </div>
        </details>
      </div>
    </header>
  );
}
