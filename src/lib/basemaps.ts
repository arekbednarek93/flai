import type { ExpressionSpecification, Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
import type { Locale } from "@/lib/i18n";
import { tuneBasemapBorders } from "@/lib/map-country-layers";

export const DARK_STYLE_URL =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

export const OSM_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

const PLACE_MIN_ZOOM: Record<string, number> = {
  place_city_dot_r2: 6.6,
  place_city_dot_r4: 7.4,
  place_city_dot_r7: 8.1,
  place_city_dot_z7: 8.3,
  place_city_r5: 8.6,
  place_city_r6: 9.2,
  place_town: 9.6,
  place_villages: 11.2,
  place_state: 6.4,
};

export function darkBasemapStyle(): string {
  return DARK_STYLE_URL;
}

export function tuneBasemapLabels(map: MapLibreMap, locale: Locale = "pl"): void {
  const textField: ExpressionSpecification =
    locale === "pl"
      ? ["coalesce", ["get", "name"], ["get", "name:en"]]
      : ["coalesce", ["get", "name:en"], ["get", "name"]];

  for (const layer of map.getStyle().layers ?? []) {
    if (layer.type !== "symbol" || !layer.id.startsWith("place_")) {
      continue;
    }
    map.setLayoutProperty(layer.id, "text-field", textField);
    const minzoom = PLACE_MIN_ZOOM[layer.id];
    if (minzoom != null) {
      map.setLayerZoomRange(layer.id, minzoom, layer.maxzoom ?? 24);
    }
  }

  tuneBasemapBorders(map);
}
