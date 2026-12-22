import type { Map as MapLibreMap } from "maplibre-gl";

const TRAIL_SOURCE = "trail";
const ROUTE_SOURCE = "route";
const ROUTE_AIRPORT_SOURCE = "route-airports";
const TRAIL_LAYER = "aircraft-trail";
const ROUTE_LAYER = "aircraft-route";
const ROUTE_AIRPORT_LAYER = "route-airport-points";
const ROUTE_AIRPORT_LABEL_LAYER = "route-airport-labels";
const AIRPORT_ICON_ORIGIN = "airport-origin";
const AIRPORT_ICON_DESTINATION = "airport-destination";

export const TRAIL_GLOW_LAYER = "aircraft-trail-glow";
export const ROUTE_GLOW_LAYER = "aircraft-route-glow";

const LINE_LAYOUT = {
  "line-cap": "round" as const,
  "line-join": "round" as const,
};

export function ensureRouteLayers(map: MapLibreMap): void {
  if (!map.getLayer(ROUTE_GLOW_LAYER)) {
    map.addLayer({
      id: ROUTE_GLOW_LAYER,
      type: "line",
      source: ROUTE_SOURCE,
      layout: LINE_LAYOUT,
      paint: {
        "line-color": "#7dd3fc",
        "line-width": 8,
        "line-opacity": 0.16,
        "line-blur": 1.4,
        "line-opacity-transition": { duration: 320, delay: 0 },
        "line-width-transition": { duration: 320, delay: 0 },
      },
    });
  }

  if (!map.getLayer(ROUTE_LAYER)) {
    map.addLayer({
      id: ROUTE_LAYER,
      type: "line",
      source: ROUTE_SOURCE,
      layout: LINE_LAYOUT,
      paint: {
        "line-color": "#bae6fd",
        "line-width": 2.6,
        "line-opacity": 0.92,
        "line-dasharray": [1.8, 1.5],
        "line-blur": 0.15,
        "line-opacity-transition": { duration: 320, delay: 0 },
        "line-width-transition": { duration: 320, delay: 0 },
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
        "icon-size": 0.3,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
      },
      paint: {
        "icon-opacity": 1,
        "icon-opacity-transition": { duration: 280, delay: 0 },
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

  if (!map.getLayer(TRAIL_GLOW_LAYER)) {
    map.addLayer({
      id: TRAIL_GLOW_LAYER,
      type: "line",
      source: TRAIL_SOURCE,
      layout: LINE_LAYOUT,
      paint: {
        "line-color": ["coalesce", ["get", "color"], "#67e8f9"],
        "line-width": 10,
        "line-opacity": 0.18,
        "line-blur": 1.6,
        "line-opacity-transition": { duration: 320, delay: 0 },
        "line-width-transition": { duration: 320, delay: 0 },
      },
    });
  }

  if (!map.getLayer(TRAIL_LAYER)) {
    map.addLayer({
      id: TRAIL_LAYER,
      type: "line",
      source: TRAIL_SOURCE,
      layout: LINE_LAYOUT,
      paint: {
        "line-color": ["coalesce", ["get", "color"], "#a5f3fc"],
        "line-width": 3.1,
        "line-opacity": 0.96,
        "line-blur": 0.2,
        "line-opacity-transition": { duration: 320, delay: 0 },
        "line-width-transition": { duration: 320, delay: 0 },
      },
    });
  }
}

export function emphasizeRouteLayers(map: MapLibreMap, focused: boolean): void {
  if (map.getLayer(TRAIL_GLOW_LAYER)) {
    map.setPaintProperty(TRAIL_GLOW_LAYER, "line-width", focused ? 13 : 10);
    map.setPaintProperty(TRAIL_GLOW_LAYER, "line-opacity", focused ? 0.28 : 0.18);
  }
  if (map.getLayer(TRAIL_LAYER)) {
    map.setPaintProperty(TRAIL_LAYER, "line-width", focused ? 3.6 : 3.1);
  }
  if (map.getLayer(ROUTE_GLOW_LAYER)) {
    map.setPaintProperty(ROUTE_GLOW_LAYER, "line-width", focused ? 11 : 8);
    map.setPaintProperty(ROUTE_GLOW_LAYER, "line-opacity", focused ? 0.24 : 0.16);
  }
  if (map.getLayer(ROUTE_LAYER)) {
    map.setPaintProperty(ROUTE_LAYER, "line-width", focused ? 3 : 2.6);
    map.setPaintProperty(ROUTE_LAYER, "line-opacity", focused ? 0.98 : 0.92);
  }
}
