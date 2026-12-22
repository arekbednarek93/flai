"use client";

import { RefreshCw, Search, Settings, SlidersHorizontal } from "lucide-react";
import { FilterPanel } from "@/components/filter-panel";
import { SettingsPanel } from "@/components/settings-panel";
import { FlaiLogo } from "@/components/flai-logo";
import { LanguageSwitch } from "@/components/language-switch";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { activeFilterCount, searchAircraft } from "@/lib/filters";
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
  const { t } = useI18n();
  const filters = useRadarStore((state) => state.filters);
  const setQuery = useRadarStore((state) => state.setQuery);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const panelOpen = usePanelPresence();
  const query = filters.query.trim();
  const results = searchAircraft(aircraft, filters.query);
  const filterCount = activeFilterCount(filters);

  return (
    <header
      className={`sp-hud pointer-events-none absolute inset-x-0 top-0 z-20 p-2 pt-[max(0.5rem,var(--sp-safe-top))] sm:p-3 ${
        panelOpen ? "lg:pr-[400px]" : ""
      }`}
    >
      <div className="sp-panel pointer-events-auto mx-auto flex max-w-5xl flex-col gap-2 rounded-[1.35rem] p-2 sm:gap-3 sm:p-3">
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
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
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
            <div className="flex items-center gap-2">
              <button type="submit" className="sp-btn min-w-0 flex-1 sm:flex-none" disabled={findingFlight}>
                {findingFlight ? (
                  <RefreshCw aria-hidden="true" size={14} className="animate-spin" />
                ) : null}
                {findingFlight ? t("findingFlight") : t("findFlight")}
              </button>
              <button
                type="button"
                className="sp-btn shrink-0"
                popoverTarget="radar-filters"
                aria-controls="radar-filters"
                aria-label={t("filters")}
              >
                <SlidersHorizontal aria-hidden="true" size={16} />
                <span className="hidden sm:inline">{t("filters")}</span>
                {filterCount > 0 ? <span className="sp-filter-count">{filterCount}</span> : null}
              </button>
              <button
                type="button"
                className="sp-btn shrink-0"
                popoverTarget="radar-settings"
                aria-controls="radar-settings"
                aria-label={t("settings")}
              >
                <Settings aria-hidden="true" size={16} />
                <span className="hidden sm:inline">{t("settings")}</span>
              </button>
            </div>
          </form>
          {findError ? <p className="sp-find-error mt-2 text-xs text-rose-300">{findError}</p> : null}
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
        {query && results.length === 0 ? (
          <p className="sp-search-empty">{t("searchNoResults")}</p>
        ) : null}

        <FilterPanel />
        <SettingsPanel />
      </div>
    </header>
  );
}
