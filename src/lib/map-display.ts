import type { Map as MapLibreMap } from "maplibre-gl";
import { setAtcBoundariesVisible } from "@/lib/map-atc-layers";

export function applyMapDisplay(map: MapLibreMap, atcBoundaries: boolean): void {
  map.getCanvas().style.filter = "";
  setAtcBoundariesVisible(map, atcBoundaries);
}
