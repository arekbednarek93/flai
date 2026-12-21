"use client";

import { Locate } from "lucide-react";
import { airportFilterFromToggles, airportToggles } from "@/lib/airports";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";

interface MapControlsProps {
  onCenter: (lat: number, lon: number) => void;
}

export function MapControls({ onCenter }: MapControlsProps) {
  const { t } = useI18n();
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const panelOpen = usePanelPresence();
  const setAirportFilter = useRadarStore((state) => state.setAirportFilter);
  const toggles = airportToggles(airportFilter);
  const setUserLocation = useRadarStore((state) => state.setUserLocation);

  const locate = () => {
    if (!navigator.geolocation) {
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
      const next = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      };
      setUserLocation(next);
      onCenter(next.lat, next.lon);
    });
  };

  return (
    <div
      className={`sp-map-controls absolute bottom-[calc(8.3rem+var(--sp-safe-bottom))] left-[max(0.5rem,var(--sp-safe-left))] z-10 flex max-w-[calc(100%-4.5rem)] flex-col gap-2 lg:bottom-32 lg:left-3 lg:max-w-none ${
        panelOpen ? "max-lg:pointer-events-none max-lg:translate-y-2 max-lg:opacity-0" : "max-lg:opacity-100"
      }`}
    >
      <button
        type="button"
        className="sp-icon-btn sp-panel self-start"
        aria-label={t("centerOnLocation")}
        onClick={locate}
      >
        <Locate aria-hidden="true" size={18} />
      </button>
      <div className="sp-panel rounded-2xl p-2 text-white">
        <p className="mb-2 hidden text-[10px] tracking-[0.16em] text-slate-400 uppercase lg:block">
          {t("airports")}
        </p>
        <div
          className="sp-scroll flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
          role="group"
          aria-label={t("airports")}
        >
          <button
            type="button"
            aria-pressed={toggles.civilian}
            className="sp-chip shrink-0 rounded-xl text-left lg:w-full"
            onClick={() =>
              setAirportFilter(airportFilterFromToggles(!toggles.civilian, toggles.military))
            }
          >
            {t("airportsCivilian")}
          </button>
          <button
            type="button"
            aria-pressed={toggles.military}
            className="sp-chip shrink-0 rounded-xl text-left lg:w-full"
            onClick={() =>
              setAirportFilter(airportFilterFromToggles(toggles.civilian, !toggles.military))
            }
          >
            {t("airportsMilitary")}
          </button>
          <button
            type="button"
            aria-pressed={airportFilter === "off"}
            className="sp-chip shrink-0 rounded-xl text-left lg:w-full"
            onClick={() => setAirportFilter(airportFilter === "off" ? "civilian" : "off")}
          >
            {t("airportsOff")}
          </button>
        </div>
      </div>
    </div>
  );
}
