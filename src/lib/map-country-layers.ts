import type { GeoJSONSource, LineLayerSpecification, Map as MapLibreMap } from "maplibre-gl";
import { findCountryAt, type CountryCollection } from "@/lib/country-geo";

export const COUNTRY_SOURCE = "countries";
export const COUNTRY_FILL_LAYER = "country-focus-fill";
export const COUNTRY_LINE_LAYER = "country-focus-line";
export const COUNTRY_GLOW_LAYER = "country-focus-glow";

const EMPTY_COUNTRIES: CountryCollection = { type: "FeatureCollection", features: [] };
const boundMaps = new WeakSet<MapLibreMap>();
let countriesPromise: Promise<CountryCollection> | null = null;
let countriesCache: CountryCollection | null = null;

export function tuneBasemapBorders(map: MapLibreMap): void {
  setLinePaint(map, "boundary_country_outline", {
    "line-color": "#67e8f9",
    "line-opacity": 0.16,
    "line-width": 7,
  });
  setLinePaint(map, "boundary_country_inner", {
    "line-color": "#b6c7d6",
    "line-opacity": 0.92,
    "line-width": ["interpolate", ["linear"], ["zoom"], 3, 1.3, 6, 1.8, 9, 2.3],
  });
  setLinePaint(map, "boundary_state", {
    "line-color": "rgba(148, 163, 184, 0.72)",
    "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.7, 8, 1.15],
  });
  if (map.getLayer("place_country_1")) {
    map.setPaintProperty("place_country_1", "text-color", "#d6e4ef");
    map.setPaintProperty("place_country_1", "text-halo-color", "#020617");
    map.setPaintProperty("place_country_1", "text-halo-width", 1.4);
  }
}

export function ensureCountryLayers(map: MapLibreMap): void {
  if (!map.getSource(COUNTRY_SOURCE)) {
    map.addSource(COUNTRY_SOURCE, { type: "geojson", data: countriesCache ?? EMPTY_COUNTRIES });
  }

  const beforeId = firstExistingLayer(map, [
    "city-airport-points",
    "aircraft-trail-glow",
    "aircraft-symbols",
  ]);

  if (!map.getLayer(COUNTRY_FILL_LAYER)) {
    map.addLayer(
      {
        id: COUNTRY_FILL_LAYER,
        type: "fill",
        source: COUNTRY_SOURCE,
        filter: ["==", ["get", "iso"], ""],
        paint: {
          "fill-color": "#22d3ee",
          "fill-opacity": 0.08,
        },
      },
      beforeId,
    );
  }

  if (!map.getLayer(COUNTRY_GLOW_LAYER)) {
    map.addLayer(
      {
        id: COUNTRY_GLOW_LAYER,
        type: "line",
        source: COUNTRY_SOURCE,
        filter: ["==", ["get", "iso"], ""],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#67e8f9",
          "line-width": 7,
          "line-opacity": 0.18,
          "line-blur": 1.2,
        },
      },
      beforeId,
    );
  }

  if (!map.getLayer(COUNTRY_LINE_LAYER)) {
    map.addLayer(
      {
        id: COUNTRY_LINE_LAYER,
        type: "line",
        source: COUNTRY_SOURCE,
        filter: ["==", ["get", "iso"], ""],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#a5f3fc",
          "line-width": 2.1,
          "line-opacity": 0.9,
        },
      },
      beforeId,
    );
  }

  if (!boundMaps.has(map)) {
    boundMaps.add(map);
    const refresh = () => {
      highlightCountryAtCenter(map);
    };
    map.on("moveend", refresh);
    map.on("idle", refresh);
  }

  void loadCountries().then((countries) => {
    const source = map.getSource(COUNTRY_SOURCE) as GeoJSONSource | undefined;
    source?.setData(countries);
    highlightCountryAtCenter(map);
  });
}

export function highlightCountryAtCenter(map: MapLibreMap): void {
  if (!countriesCache || !map.getLayer(COUNTRY_FILL_LAYER)) {
    return;
  }
  const center = map.getCenter();
  const country = findCountryAt(countriesCache, center.lat, center.lng);
  const iso = country?.iso ?? "";
  for (const layer of [COUNTRY_FILL_LAYER, COUNTRY_GLOW_LAYER, COUNTRY_LINE_LAYER]) {
    if (map.getLayer(layer)) {
      map.setFilter(layer, ["==", ["get", "iso"], iso]);
    }
  }
}

async function loadCountries(): Promise<CountryCollection> {
  if (countriesCache) {
    return countriesCache;
  }
  if (!countriesPromise) {
    countriesPromise = fetch("/geo/countries.json")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to load country borders");
        }
        return (await response.json()) as CountryCollection;
      })
      .then((countries) => {
        countriesCache = countries;
        return countries;
      })
      .catch(() => EMPTY_COUNTRIES);
  }
  return countriesPromise;
}

function firstExistingLayer(map: MapLibreMap, ids: string[]): string | undefined {
  return ids.find((id) => map.getLayer(id));
}

function setLinePaint(
  map: MapLibreMap,
  layerId: string,
  paint: NonNullable<LineLayerSpecification["paint"]>,
): void {
  if (!map.getLayer(layerId)) {
    return;
  }
  for (const [property, value] of Object.entries(paint)) {
    map.setPaintProperty(layerId, property as keyof NonNullable<LineLayerSpecification["paint"]>, value);
  }
}
