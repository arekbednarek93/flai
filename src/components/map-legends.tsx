"use client";

import { Plane } from "lucide-react";
import { AircraftTypeLegend } from "@/components/aircraft-type-legend";
import { AirportLegend } from "@/components/airport-legend";
import { AltitudeLegend } from "@/components/altitude-legend";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useEdgeRail } from "@/hooks/use-edge-rail";
import { useI18n } from "@/hooks/use-i18n";

export function MapLegends() {
  const { t } = useI18n();
  const panelOpen = usePanelPresence();
  const rail = useEdgeRail();

  return (
    <div
      className={`sp-legend-rail ${rail.open ? "is-open" : ""} ${
        panelOpen ? "max-lg:pointer-events-none max-lg:opacity-0 lg:right-auto" : ""
      }`}
      onMouseEnter={rail.onMouseEnter}
      onMouseLeave={rail.onMouseLeave}
    >
      <button
        type="button"
        className="sp-legend-rail-tab"
        aria-expanded={rail.open}
        aria-controls="map-legend-rail"
        aria-label={t("aircraftKinds")}
        onClick={rail.toggle}
      >
        <Plane aria-hidden="true" size={16} />
      </button>
      <div id="map-legend-rail" className="sp-legend-rail-panel" hidden={!rail.open}>
        <AircraftTypeLegend />
        <AltitudeLegend />
        <AirportLegend />
      </div>
    </div>
  );
}
