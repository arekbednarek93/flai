import type { Map as MapLibreMap } from "maplibre-gl";
import { ROUTE_AIRPORT_LABEL_LAYER } from "@/lib/map-setup";

export const AIRPORT_SOURCE = "city-airports";
export const AIRPORT_LAYER = "city-airport-points";
export const AIRPORT_LABEL_LAYER = "city-airport-labels";

const EMPTY_POINTS: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: "FeatureCollection",
  features: [],
};

export function raiseAirportLabelLayers(map: MapLibreMap): void {
  for (const layer of [AIRPORT_LABEL_LAYER, ROUTE_AIRPORT_LABEL_LAYER]) {
    if (map.getLayer(layer)) {
      map.moveLayer(layer);
    }
  }
}

export function setAirportSelection(map: MapLibreMap, selectedId: string | null): void {
  if (!map.getLayer(AIRPORT_LAYER)) {
    return;
  }
  const selected = selectedId ?? "";
  map.setPaintProperty(AIRPORT_LAYER, "circle-radius", [
    "case",
    ["==", ["get", "id"], selected],
    9,
    [
      "case",
      ["==", ["get", "size"], "large"],
      6,
      ["==", ["get", "size"], "small"],
      3.2,
      4.5,
    ],
  ]);
  map.setPaintProperty(AIRPORT_LAYER, "circle-stroke-width", [
    "case",
    ["==", ["get", "id"], selected],
    2.4,
    1.6,
  ]);
  map.setPaintProperty(AIRPORT_LAYER, "circle-stroke-color", [
    "case",
    ["==", ["get", "id"], selected],
    "#f8fafc",
    "#020617",
  ]);
}

export function ensureAirportLayers(map: MapLibreMap): void {
  if (!map.getSource(AIRPORT_SOURCE)) {
    map.addSource(AIRPORT_SOURCE, { type: "geojson", data: EMPTY_POINTS });
  }

  if (!map.getLayer(AIRPORT_LAYER)) {
    map.addLayer({
      id: AIRPORT_LAYER,
      type: "circle",
      source: AIRPORT_SOURCE,
      paint: {
        "circle-radius": [
          "case",
          ["==", ["get", "size"], "large"],
          6,
          ["==", ["get", "size"], "small"],
          3.2,
          4.5,
        ],
        "circle-color": [
          "case",
          ["==", ["get", "kind"], "military"],
          "#fbbf24",
          "#67e8f9",
        ],
        "circle-stroke-width": 1.6,
        "circle-stroke-color": "#020617",
        "circle-opacity": ["case", ["==", ["get", "size"], "small"], 0.72, 0.95],
      },
    });
  }

  if (!map.getLayer(AIRPORT_LABEL_LAYER)) {
    map.addLayer({
      id: AIRPORT_LABEL_LAYER,
      type: "symbol",
      source: AIRPORT_SOURCE,
      minzoom: 7.6,
      filter: [
        "any",
        ["all", [">=", ["zoom"], 7.6], ["==", ["get", "size"], "large"]],
        ["all", [">=", ["zoom"], 8.5], ["==", ["get", "kind"], "military"]],
        ["all", [">=", ["zoom"], 8.8], ["==", ["get", "size"], "medium"]],
        [">=", ["zoom"], 10],
      ],
      layout: {
        "text-field": [
          "step",
          ["zoom"],
          ["get", "code"],
          9.2,
          [
            "case",
            ["==", ["get", "city"], ""],
            ["get", "code"],
            ["concat", ["get", "code"], "  ", ["get", "city"]],
          ],
        ],
        "text-size": ["interpolate", ["linear"], ["zoom"], 7.6, 10, 10, 12],
        "text-offset": [0, 1.05],
        "text-anchor": "top",
        "text-optional": true,
        "text-padding": 4,
        "text-letter-spacing": 0.04,
      },
      paint: {
        "text-color": [
          "case",
          ["==", ["get", "kind"], "military"],
          "#fde68a",
          "#cffafe",
        ],
        "text-halo-color": "#020617",
        "text-halo-width": 1.6,
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 7.6, 0.82, 9, 1],
      },
    });
  }
}
