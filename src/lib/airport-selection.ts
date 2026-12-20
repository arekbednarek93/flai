import { findAirportByCode, type MapAirport } from "@/lib/airports";

export function airportCodeFromProperties(
  properties: GeoJSON.GeoJsonProperties | null | undefined,
): string | null {
  const raw = properties?.id ?? properties?.icao ?? properties?.code;
  if (typeof raw !== "string") {
    return null;
  }
  const code = raw.trim().toUpperCase();
  return code || null;
}

export function fallbackAirportFromFeature(
  properties: GeoJSON.GeoJsonProperties | null | undefined,
  lon: number,
  lat: number,
): MapAirport | null {
  const code = airportCodeFromProperties(properties);
  if (!code || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  const icao = typeof properties?.icao === "string" && properties.icao.trim()
    ? properties.icao.trim().toUpperCase()
    : code.length === 4
      ? code
      : code;
  const iata = typeof properties?.code === "string" && properties.code.trim().length === 3
    ? properties.code.trim().toUpperCase()
    : code.length === 3
      ? code
      : null;
  const city = typeof properties?.city === "string" && properties.city.trim()
    ? properties.city.trim()
    : null;

  return {
    id: icao,
    icao,
    iata,
    name: city ?? icao,
    city,
    lat,
    lon,
    kind: properties?.kind === "military" ? "military" : "civilian",
    size: properties?.size === "medium" || properties?.size === "small" ? properties.size : "large",
    elevationFt: null,
    country: null,
    region: null,
    scheduledService: false,
    wikipediaUrl: null,
    homeUrl: null,
  };
}

export async function resolveAirportSelection(
  properties: GeoJSON.GeoJsonProperties | null | undefined,
  lon: number,
  lat: number,
  localAirports: MapAirport[],
  signal?: AbortSignal,
): Promise<MapAirport | null> {
  const code = airportCodeFromProperties(properties);
  const local = code ? findAirportByCode(localAirports, code) : null;
  if (local) {
    return local;
  }

  if (code) {
    try {
      const response = await fetch(`/api/airports?id=${encodeURIComponent(code)}`, { signal });
      if (response.ok) {
        const payload = (await response.json()) as { airport?: MapAirport };
        if (payload.airport) {
          return payload.airport;
        }
      }
    } catch {
      // Fall back to the map feature when the catalog lookup is unavailable.
    }
  }

  return fallbackAirportFromFeature(properties, lon, lat);
}
