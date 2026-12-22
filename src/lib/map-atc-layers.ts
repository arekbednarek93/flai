import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";

export const ATC_SOURCE = "atc-boundaries";
export const ATC_LINE_LAYER = "atc-boundary-line";
export const ATC_LABEL_LAYER = "atc-boundary-label";
export const ATC_LABEL_SOURCE = "atc-boundary-labels";

const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };
let boundariesPromise: Promise<GeoJSON.FeatureCollection> | null = null;
let boundariesCache: GeoJSON.FeatureCollection | null = null;

export function ensureAtcLayers(map: MapLibreMap): void {
  if (!map.getSource(ATC_SOURCE)) {
    map.addSource(ATC_SOURCE, { type: "geojson", data: boundariesCache ?? EMPTY });
  }
  if (!map.getSource(ATC_LABEL_SOURCE)) {
    map.addSource(ATC_LABEL_SOURCE, { type: "geojson", data: EMPTY });
  }

  const beforeId = map.getLayer("city-airport-points")
    ? "city-airport-points"
    : map.getLayer("aircraft-symbols")
      ? "aircraft-symbols"
      : undefined;

  if (!map.getLayer(ATC_LINE_LAYER)) {
    map.addLayer(
      {
        id: ATC_LINE_LAYER,
        type: "line",
        source: ATC_SOURCE,
        layout: {
          visibility: "none",
          "line-cap": "round",
          "line-join": "round",
        },
        paint: {
          "line-color": "#fbbf24",
          "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.8, 6, 1.3, 9, 1.8],
          "line-opacity": 0.78,
          "line-dasharray": [2.2, 1.4],
        },
      },
      beforeId,
    );
  }

  if (!map.getLayer(ATC_LABEL_LAYER)) {
    map.addLayer(
      {
        id: ATC_LABEL_LAYER,
        type: "symbol",
        source: ATC_LABEL_SOURCE,
        minzoom: 4.6,
        layout: {
          visibility: "none",
          "text-field": ["get", "id"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 4.6, 10, 8, 12],
          "text-letter-spacing": 0.08,
          "text-allow-overlap": false,
        },
        paint: {
          "text-color": "#fde68a",
          "text-halo-color": "#020617",
          "text-halo-width": 1.4,
          "text-opacity": 0.9,
        },
      },
      beforeId,
    );
  }
}

export function setAtcBoundariesVisible(map: MapLibreMap, visible: boolean): void {
  ensureAtcLayers(map);
  const visibility = visible ? "visible" : "none";
  if (map.getLayer(ATC_LINE_LAYER)) {
    map.setLayoutProperty(ATC_LINE_LAYER, "visibility", visibility);
  }
  if (map.getLayer(ATC_LABEL_LAYER)) {
    map.setLayoutProperty(ATC_LABEL_LAYER, "visibility", visibility);
  }
  if (visible) {
    void loadBoundaries().then((collection) => {
      const source = map.getSource(ATC_SOURCE) as GeoJSONSource | undefined;
      const labels = map.getSource(ATC_LABEL_SOURCE) as GeoJSONSource | undefined;
      source?.setData(collection);
      labels?.setData(toLabelCollection(collection));
    });
  }
}

async function loadBoundaries(): Promise<GeoJSON.FeatureCollection> {
  if (boundariesCache) {
    return boundariesCache;
  }
  if (!boundariesPromise) {
    boundariesPromise = fetch("/geo/fir-boundaries.json")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to load ATC boundaries");
        }
        return (await response.json()) as GeoJSON.FeatureCollection;
      })
      .then((collection) => {
        boundariesCache = collection;
        return collection;
      })
      .catch(() => EMPTY);
  }
  return boundariesPromise;
}

function toLabelCollection(collection: GeoJSON.FeatureCollection): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: collection.features.flatMap((feature) => {
      const lon = Number(feature.properties?.labelLon);
      const lat = Number(feature.properties?.labelLat);
      const id = feature.properties?.id;
      if (!Number.isFinite(lon) || !Number.isFinite(lat) || typeof id !== "string") {
        return [];
      }
      return [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [lon, lat] },
          properties: { id },
        },
      ];
    }),
  };
}
