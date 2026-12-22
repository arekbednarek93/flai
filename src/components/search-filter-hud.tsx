"use client";

import { RefreshCw, Search, SlidersHorizontal, X } from "lucide-react";
import { FilterPanel } from "@/components/filter-panel";
import { FlaiLogo } from "@/components/flai-logo";
import { useHudChrome } from "@/hooks/use-hud-chrome";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { activeFilterCount, searchAircraft } from "@/lib/filters";
import { useRadarStore } from "@/store/radar-store";
import type { ScheduleLeg } from "@/lib/flight-schedule";
import type { Aircraft } from "@/types/flight";

interface SearchFilterHudProps {
  aircraft: Aircraft[];
  refreshing: boolean;
  onFindFlight: (query: string) => void;
  findingFlight: boolean;
  findError: string | null;
  scheduledFlight: ScheduleLeg | null;
  scheduledFlightQuery: string | null;
  myFlight: string | null;
  onOpenMyFlight: () => void;
  onClearMyFlight: () => void;
}

export function SearchFilterHud({
  aircraft,
  refreshing,
  onFindFlight,
  findingFlight,
  findError,
  scheduledFlight,
  scheduledFlightQuery,
  myFlight,
  onOpenMyFlight,
  onClearMyFlight,
}: SearchFilterHudProps) {
  const { t } = useI18n();
  const filters = useRadarStore((state) => state.filters);
  const setQuery = useRadarStore((state) => state.setQuery);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const panelOpen = usePanelPresence();
  const query = filters.query.trim();
  const results = searchAircraft(aircraft, filters.query);
  const filterCount = activeFilterCount(filters);
  const forceOpen = Boolean(findingFlight || findError || scheduledFlight || results.length > 0);
  const hud = useHudChrome(forceOpen);

  return (
    <header
      className={`sp-hud pointer-events-none absolute inset-x-0 top-0 z-20 p-2 pt-[max(0.5rem,var(--sp-safe-top))] sm:p-3 ${
        panelOpen ? "lg:pr-[400px]" : ""
      }`}
      data-collapsed={hud.collapsed ? "true" : "false"}
    >
      <div
        className="sp-panel sp-hud-panel pointer-events-auto mx-auto flex max-w-6xl flex-col gap-2 rounded-[1.35rem] p-2"
        onMouseEnter={hud.expandOnHover}
        onMouseLeave={(event) => {
          if (event.currentTarget.contains(document.activeElement)) {
            return;
          }
          hud.collapseOnLeave();
        }}
        onFocusCapture={hud.expand}
        onPointerDown={() => {
          if (!hud.hoverCapable) {
            hud.expand();
          }
        }}
      >
        <search>
          <form
            className="sp-hud-bar flex items-center gap-1.5 sm:gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              onFindFlight(filters.query);
            }}
          >
            <FlaiLogo kicker={t("liveRadar")} compact={hud.collapsed} />
            <label className="sp-search-field relative min-w-0 flex-1" htmlFor="flight-search">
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
                onFocus={hud.expand}
                placeholder={t("searchPlaceholder")}
                autoComplete="off"
                className="sp-input sp-input-with-filter"
              />
              <button
                type="button"
                className="sp-search-filter"
                popoverTarget="radar-filters"
                aria-controls="radar-filters"
                aria-label={t("filters")}
              >
                <SlidersHorizontal aria-hidden="true" size={15} />
                {filterCount > 0 ? <span className="sp-filter-count">{filterCount}</span> : null}
              </button>
            </label>
            <button
              type="submit"
              className="sp-btn sp-hud-find shrink-0"
              disabled={findingFlight}
              aria-label={findingFlight ? t("findingFlight") : t("findFlight")}
            >
              {findingFlight ? (
                <RefreshCw aria-hidden="true" size={14} className="animate-spin" />
              ) : (
                <Search aria-hidden="true" size={14} className="sp-hud-find-icon" />
              )}
              <span className="sp-hud-find-label">{findingFlight ? t("findingFlight") : t("findFlight")}</span>
            </button>
            {refreshing ? <span className="sr-only">{t("refreshFlights")}</span> : null}
          </form>
          {scheduledFlight ? (
            <div className="sp-hud-extra mt-2 rounded-2xl border border-cyan-300/15 bg-slate-950/60 px-3 py-2">
              <p className="text-xs text-cyan-100">{scheduledFlightQuery}</p>
              <p className="text-[11px] text-slate-400">{t("notDeparted")}</p>
              <div className="mt-2 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] tracking-[0.16em] text-emerald-300 uppercase">{t("dep")}</p>
                  <p className="text-sm font-semibold text-white">{scheduledFlight.origin}</p>
                  <p className="font-mono text-sm text-emerald-100">{scheduledFlight.departure}</p>
                </div>
                <span className="pb-1 text-cyan-300">→</span>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.16em] text-sky-300 uppercase">{t("arr")}</p>
                  <p className="text-sm font-semibold text-white">{scheduledFlight.destination}</p>
                  <p className="font-mono text-sm text-sky-100">{scheduledFlight.arrival}</p>
                </div>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{t("scheduleLocal")}</p>
            </div>
          ) : findError ? (
            <p className="sp-find-error sp-hud-extra mt-2 text-xs text-rose-300">{findError}</p>
          ) : null}
          {myFlight ? (
            <div className="sp-hud-extra mt-2 flex items-center gap-2">
              <button type="button" className="sp-chip" onClick={onOpenMyFlight}>
                {t("openMyFlight")}: {myFlight}
              </button>
              <button
                type="button"
                className="sp-icon-btn"
                aria-label={t("clearMyFlight")}
                onClick={onClearMyFlight}
              >
                <X aria-hidden="true" size={14} />
              </button>
            </div>
          ) : null}
        </search>

        {results.length > 0 ? (
          <ul className="sp-results sp-hud-extra sp-scroll max-h-40 overflow-y-auto rounded-2xl border border-cyan-300/10 bg-slate-950/70 text-sm">
            {results.map((item) => (
              <li key={item.hex}>
                <button
                  type="button"
                  className="sp-result flex w-full items-center justify-between px-3 py-2.5 text-left text-slate-100"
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
        {query && results.length === 0 && !scheduledFlight ? (
          <p className="sp-search-empty sp-hud-extra">{t("searchNoResults")}</p>
        ) : null}

        <FilterPanel />
      </div>
    </header>
  );
}
