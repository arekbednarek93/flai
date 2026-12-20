import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import {
  ALTITUDE_BANDS,
  BAND_COLORS,
  ICON_KINDS,
  aircraftSvg,
  iconImageId,
  rasterizeSvg,
} from "@/lib/aircraft-icons";

export const AIRCRAFT_SOURCE = "aircraft";
export const TRAIL_SOURCE = "trail";
export const EMERGENCY_SOURCE = "emergency";
export const ROUTE_SOURCE = "route";
export const ROUTE_AIRPORT_SOURCE = "route-airports";
export const AIRCRAFT_LAYER = "aircraft-symbols";
export const AIRCRAFT_LABEL_LAYER = "aircraft-labels";
export const TRAIL_LAYER = "aircraft-trail";
export const EMERGENCY_LAYER = "aircraft-emergency";
export const SELECTED_LAYER = "aircraft-selected";
export const ROUTE_LAYER = "aircraft-route";
export const ROUTE_AIRPORT_LAYER = "route-airport-points";
export const ROUTE_AIRPORT_LABEL_LAYER = "route-airport-labels";

const EMPTY_POINTS: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: "FeatureCollection",
  features: [],
};

const EMPTY_LINES: GeoJSON.FeatureCollection<GeoJSON.LineString> = {
  type: "FeatureCollection",
  features: [],
};

export const AIRPORT_ICON_ORIGIN = "airport-origin";
export const AIRPORT_ICON_DESTINATION = "airport-destination";

async function registerPngIcon(map: MapLibreMap, id: string, url: string): Promise<void> {
  if (map.hasImage(id)) {
    return;
  }
  const image = await createImageBitmap(await (await fetch(url)).blob());
  if (!map.hasImage(id)) {
    map.addImage(id, image, { pixelRatio: 2 });
  }
}

export async function registerAircraftIcons(map: MapLibreMap): Promise<void> {
  await Promise.all([
    registerPngIcon(map, AIRPORT_ICON_ORIGIN, "/models/previews/airport-origin.png"),
    registerPngIcon(map, AIRPORT_ICON_DESTINATION, "/models/previews/airport-destination.png"),
  ]);
  for (const kind of ICON_KINDS) {
    for (const band of ALTITUDE_BANDS) {
      const id = iconImageId(kind, band);
      if (map.hasImage(id)) {
        continue;
      }
      const image = await rasterizeSvg(aircraftSvg(kind, BAND_COLORS[band]));
      if (!map.hasImage(id)) {
        map.addImage(id, image, { pixelRatio: 2 });
      }
    }
  }
}

export function ensureRadarLayers(map: MapLibreMap): void {
  if (!map.getSource(TRAIL_SOURCE)) {
    map.addSource(TRAIL_SOURCE, { type: "geojson", data: EMPTY_LINES });
  }
  if (!map.getSource(EMERGENCY_SOURCE)) {
    map.addSource(EMERGENCY_SOURCE, { type: "geojson", data: EMPTY_POINTS });
  }
  if (!map.getSource(AIRCRAFT_SOURCE)) {
    map.addSource(AIRCRAFT_SOURCE, { type: "geojson", data: EMPTY_POINTS });
  }
  if (!map.getSource(ROUTE_SOURCE)) {
    map.addSource(ROUTE_SOURCE, { type: "geojson", data: EMPTY_LINES });
  }
  if (!map.getSource(ROUTE_AIRPORT_SOURCE)) {
    map.addSource(ROUTE_AIRPORT_SOURCE, { type: "geojson", data: EMPTY_POINTS });
  }

  if (!map.getLayer(ROUTE_LAYER)) {
    map.addLayer({
      id: ROUTE_LAYER,
      type: "line",
      source: ROUTE_SOURCE,
      paint: {
        "line-color": "#7dd3fc",
        "line-width": 2.4,
        "line-opacity": 0.82,
        "line-dasharray": [1.4, 1.2],
        "line-blur": 0.3,
      },
    });
  }

  if (!map.getLayer(ROUTE_AIRPORT_LAYER)) {
    map.addLayer({
      id: ROUTE_AIRPORT_LAYER,
      type: "symbol",
      source: ROUTE_AIRPORT_SOURCE,
      layout: {
        "icon-image": [
          "case",
          ["==", ["get", "role"], "origin"],
          AIRPORT_ICON_ORIGIN,
          AIRPORT_ICON_DESTINATION,
        ],
        "icon-size": 0.28,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
      },
      paint: {
        "icon-opacity": 1,
      },
    });
  }

  if (!map.getLayer(ROUTE_AIRPORT_LABEL_LAYER)) {
    map.addLayer({
      id: ROUTE_AIRPORT_LABEL_LAYER,
      type: "symbol",
      source: ROUTE_AIRPORT_SOURCE,
      layout: {
        "text-field": ["concat", ["get", "roleLabel"], "  ", ["get", "code"]],
        "text-size": 13,
        "text-offset": [0, 1.7],
        "text-anchor": "top",
        "text-allow-overlap": true,
      },
      paint: {
        "text-color": [
          "case",
          ["==", ["get", "role"], "origin"],
          "#bbf7d0",
          "#bae6fd",
        ],
        "text-halo-color": "#020617",
        "text-halo-width": 1.6,
      },
    });
  }

  if (!map.getLayer(TRAIL_LAYER)) {
    map.addLayer({
      id: TRAIL_LAYER,
      type: "line",
      source: TRAIL_SOURCE,
      paint: {
        "line-color": "#67e8f9",
        "line-width": 3.4,
        "line-opacity": 0.95,
        "line-blur": 0.4,
      },
    });
  }

  if (!map.getLayer(EMERGENCY_LAYER)) {
    map.addLayer({
      id: EMERGENCY_LAYER,
      type: "circle",
      source: EMERGENCY_SOURCE,
      paint: {
        "circle-radius": 16,
        "circle-color": "#ef4444",
        "circle-opacity": 0.28,
        "circle-stroke-width": 1.5,
        "circle-stroke-color": "#fecaca",
      },
    });
  }

  if (!map.getLayer(SELECTED_LAYER)) {
    map.addLayer({
      id: SELECTED_LAYER,
      type: "circle",
      source: AIRCRAFT_SOURCE,
      filter: ["==", ["get", "selected"], 1],
      paint: {
        "circle-radius": 20,
        "circle-color": "#67e8f9",
        "circle-opacity": 0.12,
        "circle-stroke-width": 2,
        "circle-stroke-color": "#a5f3fc",
      },
    });
  }

  if (!map.getLayer(AIRCRAFT_LAYER)) {
    map.addLayer({
      id: AIRCRAFT_LAYER,
      type: "symbol",
      source: AIRCRAFT_SOURCE,
      layout: {
        "icon-image": ["get", "icon"],
        "icon-size": ["case", ["==", ["get", "selected"], 1], 0.72, 0.56],
        "icon-rotate": ["get", "track"],
        "icon-rotation-alignment": "map",
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
      },
      paint: {
        "icon-opacity": 1,
      },
    });
  }

  if (!map.getLayer(AIRCRAFT_LABEL_LAYER)) {
    map.addLayer({
      id: AIRCRAFT_LABEL_LAYER,
      type: "symbol",
      source: AIRCRAFT_SOURCE,
      minzoom: 7.5,
      layout: {
        "text-field": ["get", "callsign"],
        "text-size": 11,
        "text-offset": [0, 1.3],
        "text-anchor": "top",
        "text-optional": true,
      },
      paint: {
        "text-color": "#f8fafc",
        "text-halo-color": "#020617",
        "text-halo-width": 1.5,
      },
    });
  }
}

export function pulseRadarLayers(map: MapLibreMap, timestamp: number): void {
  if (map.getLayer(EMERGENCY_LAYER)) {
    map.setPaintProperty(EMERGENCY_LAYER, "circle-radius", 14 + Math.sin(timestamp / 280) * 4);
  }
  if (map.getLayer(SELECTED_LAYER)) {
    map.setPaintProperty(SELECTED_LAYER, "circle-radius", 18 + Math.sin(timestamp / 340) * 3);
    map.setPaintProperty(
      SELECTED_LAYER,
      "circle-opacity",
      0.1 + (Math.sin(timestamp / 340) + 1) * 0.05,
    );
  }
}

export function setGeoJsonData(
  map: MapLibreMap,
  sourceId: string,
  data: GeoJSON.GeoJSON,
): void {
  const source = map.getSource(sourceId) as GeoJSONSource | undefined;
  source?.setData(data);
}
