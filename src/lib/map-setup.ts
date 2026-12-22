import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import {
  ALTITUDE_BANDS,
  BAND_COLORS,
  ICON_KINDS,
  aircraftSvg,
  iconImageId,
  rasterizeSvg,
} from "@/lib/aircraft-icons";
import { aircraftHaloScale, aircraftIconSizeExpression } from "@/lib/aircraft-scale";
import { ensureAtcLayers } from "@/lib/map-atc-layers";
import { ensureCountryLayers } from "@/lib/map-country-layers";
import { ensureRouteLayers } from "@/lib/map-route-layers";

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
export const USER_LOCATION_SOURCE = "user-location";
export const USER_LOCATION_LAYER = "user-location-point";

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
  ensureCountryLayers(map);
  ensureAtcLayers(map);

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
  if (!map.getSource(USER_LOCATION_SOURCE)) {
    map.addSource(USER_LOCATION_SOURCE, { type: "geojson", data: EMPTY_POINTS });
  }

  ensureRouteLayers(map);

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
        "icon-size": aircraftIconSizeExpression(),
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
      minzoom: 8.2,
      layout: {
        "text-field": ["get", "callsign"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 8.2, 10, 11, 12],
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
  const scale = aircraftHaloScale(map.getZoom());
  if (map.getLayer(EMERGENCY_LAYER)) {
    map.setPaintProperty(
      EMERGENCY_LAYER,
      "circle-radius",
      (12 + Math.sin(timestamp / 280) * 3) * scale,
    );
  }
  if (map.getLayer(SELECTED_LAYER)) {
    map.setPaintProperty(
      SELECTED_LAYER,
      "circle-radius",
      (15 + Math.sin(timestamp / 340) * 2.5) * scale,
    );
    map.setPaintProperty(
      SELECTED_LAYER,
      "circle-opacity",
      0.1 + (Math.sin(timestamp / 340) + 1) * 0.05,
    );
  }
}

export function setUserLocationMarker(
  map: MapLibreMap,
  location: { lat: number; lon: number } | null,
): void {
  if (!map.getLayer(USER_LOCATION_LAYER)) {
    map.addLayer({
      id: USER_LOCATION_LAYER,
      type: "circle",
      source: USER_LOCATION_SOURCE,
      paint: {
        "circle-radius": 7,
        "circle-color": "#67e8f9",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#f8fafc",
      },
    });
  }

  setGeoJsonData(map, USER_LOCATION_SOURCE, {
    type: "FeatureCollection",
    features: location
      ? [
          {
            type: "Feature",
            geometry: { type: "Point", coordinates: [location.lon, location.lat] },
            properties: {},
          },
        ]
      : [],
  });
}

export function setGeoJsonData(
  map: MapLibreMap,
  sourceId: string,
  data: GeoJSON.GeoJSON,
): void {
  const source = map.getSource(sourceId) as GeoJSONSource | undefined;
  source?.setData(data);
}
