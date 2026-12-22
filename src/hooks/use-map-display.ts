"use client";

import { useEffect, type RefObject } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { tuneBasemapLabels } from "@/lib/basemaps";
import { applyMapLibreLocale } from "@/lib/map-locale";
import { applyMapDisplay } from "@/lib/map-display";
import { useRadarStore } from "@/store/radar-store";

export function useMapDisplay(mapRef: RefObject<MapLibreMap | null>): void {
  const locale = useRadarStore((state) => state.locale);
  const atcBoundaries = useRadarStore((state) => state.atcBoundaries);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }
    const apply = () => {
      applyMapLibreLocale(map, locale);
      if (map.getStyle()?.layers?.length) {
        tuneBasemapLabels(map, locale);
        applyMapDisplay(map, atcBoundaries);
      }
    };
    apply();
    map.on("style.load", apply);
    return () => {
      map.off("style.load", apply);
    };
  }, [atcBoundaries, locale, mapRef]);
}
