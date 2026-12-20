import { TtlCache } from "@/lib/cache";
import { haversineNm } from "@/lib/geo";
import {
  normalizeAdsbResponse,
  normalizeOpenSkyStates,
  normalizeTimestampMs,
} from "@/lib/normalize";
import { fetchJson, openskyBbox, UpstreamError } from "@/lib/upstream";
import type { Aircraft, DataSourceId, FlightsResponse, RawAdsbResponse } from "@/types/flight";

const flightsCache = new TtlCache<FlightsResponse>(5000);
const STALE_MS = 45_000;

interface FlightQuery {
  lat: number;
  lon: number;
  radiusNm: number;
  military: boolean;
}

function cacheKey(query: FlightQuery): string {
  return [
    query.military ? "mil" : "point",
    query.lat.toFixed(2),
    query.lon.toFixed(2),
    query.radiusNm,
  ].join(":");
}

function withinRadius(
  aircraft: Aircraft[],
  lat: number,
  lon: number,
  radiusNm: number,
): Aircraft[] {
  return aircraft.filter((item) => haversineNm(lat, lon, item.lat, item.lon) <= radiusNm);
}

async function fetchAdsbLol(query: FlightQuery): Promise<{ aircraft: Aircraft[]; now: number }> {
  const url = query.military
    ? "https://api.adsb.lol/v2/mil"
    : `https://api.adsb.lol/v2/point/${query.lat.toFixed(4)}/${query.lon.toFixed(4)}/${query.radiusNm}`;
  const payload = await fetchJson<RawAdsbResponse>(url);
  const aircraft = normalizeAdsbResponse(payload);
  return {
    aircraft: query.military
      ? withinRadius(aircraft, query.lat, query.lon, query.radiusNm)
      : aircraft,
    now: normalizeTimestampMs(payload.now),
  };
}

async function fetchAdsbFi(query: FlightQuery): Promise<{ aircraft: Aircraft[]; now: number }> {
  const url = `https://opendata.adsb.fi/api/v2/lat/${query.lat.toFixed(4)}/lon/${query.lon.toFixed(4)}/dist/${query.radiusNm}`;
  const payload = await fetchJson<RawAdsbResponse>(url);
  let aircraft = normalizeAdsbResponse(payload);
  if (query.military) {
    aircraft = aircraft.filter((item) => item.military);
  }
  return { aircraft, now: normalizeTimestampMs(payload.now) };
}

async function fetchOpenSky(query: FlightQuery): Promise<{ aircraft: Aircraft[]; now: number }> {
  const box = openskyBbox(query.lat, query.lon, query.radiusNm);
  const url = `https://opensky-network.org/api/states/all?lamin=${box.lamin}&lomin=${box.lomin}&lamax=${box.lamax}&lomax=${box.lomax}`;
  const payload = await fetchJson<{ time?: number; states?: unknown }>(url);
  let aircraft = normalizeOpenSkyStates(payload.states);
  if (query.military) {
    aircraft = [];
  }
  return {
    aircraft,
    now: normalizeTimestampMs(payload.time),
  };
}

async function fetchWithFallback(
  query: FlightQuery,
): Promise<{ aircraft: Aircraft[]; now: number; source: DataSourceId }> {
  const attempts: Array<{
    source: DataSourceId;
    run: () => Promise<{ aircraft: Aircraft[]; now: number }>;
  }> = [
    { source: "adsb.lol", run: () => fetchAdsbLol(query) },
    { source: "adsb.fi", run: () => fetchAdsbFi(query) },
    { source: "opensky", run: () => fetchOpenSky(query) },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    try {
      const result = await attempt.run();
      return { ...result, source: attempt.source };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All ADS-B sources failed");
}

export async function getFlights(query: FlightQuery): Promise<FlightsResponse> {
  const key = cacheKey(query);
  const cached = flightsCache.get(key);
  if (cached) {
    return { ...cached, cached: true };
  }

  try {
    const result = await fetchWithFallback(query);
    const response: FlightsResponse = {
      aircraft: result.aircraft,
      source: result.source,
      fetchedAt: Date.now(),
      now: result.now,
      cached: false,
    };
    flightsCache.set(key, response);
    return response;
  } catch (error) {
    const stale = flightsCache.getStale(key, STALE_MS);
    if (stale) {
      return { ...stale, cached: true };
    }
    if (error instanceof UpstreamError && error.status === 429) {
      throw Object.assign(new Error("Unable to fetch live flights"), { status: 429 });
    }
    const status = error instanceof UpstreamError ? error.status : 502;
    throw Object.assign(new Error("Unable to fetch live flights"), { status });
  }
}
