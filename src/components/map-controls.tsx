"use client";

import { LocateFixed } from "lucide-react";
import { useState } from "react";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { isLocationDenied, requestCurrentLocation } from "@/lib/geolocation";
import { useRadarStore } from "@/store/radar-store";

interface MapControlsProps {
  onCenter: (lat: number, lon: number) => void;
}

export function MapControls({ onCenter }: MapControlsProps) {
  const { t } = useI18n();
  const panelOpen = usePanelPresence();
  const setUserLocation = useRadarStore((state) => state.setUserLocation);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<"locationDenied" | "locationUnavailable" | null>(null);

  const locate = () => {
    setLocating(true);
    setError(null);
    void requestCurrentLocation()
      .then((next) => {
        setUserLocation(next);
        onCenter(next.lat, next.lon);
      })
      .catch((cause: unknown) => {
        setError(isLocationDenied(cause) ? "locationDenied" : "locationUnavailable");
      })
      .finally(() => {
        setLocating(false);
      });
  };

  return (
    <div
      className={`sp-map-controls absolute bottom-[calc(3.8rem+var(--sp-safe-bottom))] left-[max(0.5rem,var(--sp-safe-left))] z-10 flex max-w-[min(16rem,calc(100%-4.5rem))] flex-col items-start gap-2 lg:bottom-16 lg:left-3 ${
        panelOpen ? "max-lg:pointer-events-none max-lg:translate-y-2 max-lg:opacity-0" : "max-lg:opacity-100"
      }`}
    >
      <button
        type="button"
        className="sp-locate-btn"
        aria-label={locating ? t("locating") : t("centerOnLocation")}
        disabled={locating}
        onClick={locate}
      >
        <LocateFixed aria-hidden="true" size={22} className={locating ? "animate-pulse" : ""} />
      </button>
      {error ? (
        <p className="sp-panel sp-locate-error rounded-xl px-2 py-1 text-[11px] text-rose-200">{t(error)}</p>
      ) : null}
    </div>
  );
}
