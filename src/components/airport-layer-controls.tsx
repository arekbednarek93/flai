"use client";

import { useI18n } from "@/hooks/use-i18n";
import { airportFilterFromToggles, airportToggles } from "@/lib/airports";
import { useRadarStore } from "@/store/radar-store";

export function AirportLayerControls() {
  const { t } = useI18n();
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const setAirportFilter = useRadarStore((state) => state.setAirportFilter);
  const toggles = airportToggles(airportFilter);

  return (
    <div className="mt-3 flex flex-col gap-1.5">
      <p className="px-0.5 text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("airports")}</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("airports")}>
        <button
          type="button"
          aria-pressed={toggles.civilian}
          className="sp-chip"
          onClick={() =>
            setAirportFilter(airportFilterFromToggles(!toggles.civilian, toggles.military))
          }
        >
          {t("airportsCivilian")}
        </button>
        <button
          type="button"
          aria-pressed={toggles.military}
          className="sp-chip"
          onClick={() =>
            setAirportFilter(airportFilterFromToggles(toggles.civilian, !toggles.military))
          }
        >
          {t("airportsMilitary")}
        </button>
        <button
          type="button"
          aria-pressed={airportFilter === "off"}
          className="sp-chip"
          onClick={() => setAirportFilter(airportFilter === "off" ? "civilian" : "off")}
        >
          {t("airportsOff")}
        </button>
      </div>
    </div>
  );
}
