"use client";

import { TrafficFilterBar } from "@/components/traffic-filter-bar";
import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { formatAltitude } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";

export function FilterPanel() {
  const { locale, t } = useI18n();
  const filters = useRadarStore((state) => state.filters);
  const units = useRadarStore((state) => state.units);
  const setAltitudeRange = useRadarStore((state) => state.setAltitudeRange);

  return (
    <div
      id="radar-filters"
      popover="auto"
      className="sp-panel sp-filter-sheet sp-scroll text-slate-100"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="sp-kicker">{t("filters")}</p>
        <button
          type="button"
          className="sp-btn"
          popoverTarget="radar-filters"
          popoverTargetAction="hide"
        >
          {t("closeFilters")}
        </button>
      </div>
      <section className="rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-3">
        <TrafficFilterBar />
      </section>
      <section className="mt-3 rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-3 text-xs text-slate-300">
        <p className="font-medium text-slate-200">{t("altitudeFilter")}</p>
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
      </section>
    </div>
  );
}
