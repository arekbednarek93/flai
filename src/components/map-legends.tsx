"use client";

import { AirportLegend } from "@/components/airport-legend";
import { AltitudeLegend } from "@/components/altitude-legend";
import { SpeedTrackLegend } from "@/components/speed-track-legend";
import { usePanelPresence } from "@/hooks/use-drawer-presence";

export function MapLegends() {
  const panelOpen = usePanelPresence();

  return (
    <div
      className={`sp-legend-stack ${panelOpen ? "max-lg:pointer-events-none max-lg:translate-y-2 max-lg:opacity-0 lg:right-[400px]" : "max-lg:opacity-100"}`}
    >
      <SpeedTrackLegend />
      <AltitudeLegend />
      <AirportLegend />
    </div>
  );
}
