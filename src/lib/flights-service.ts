import { applyAircraftIdentity, rememberAircraftIdentity } from "@/lib/aircraft-identity";
import { TtlCache } from "@/lib/cache";
import { clampRadiusNm, haversineNm } from "@/lib/geo";
import {
  normalizeAdsbResponse,
  normalizeOpenSkyStates,
  normalizeTimestampMs,
} from "@/lib/normalize";
import { fetchJson, openskyBbox, UpstreamError } from "@/lib/upstream";
import type { Aircraft, DataSourceId, FlightsResponse, RawAdsbResponse } from "@/types/flight";

const flightsCache = new TtlCache<FlightsResponse>(5000);
const STALE_MS = 45_000;
const ADSB_LOL_TIMEOUT_MS = 3000;
const ADSB_FI_GAP_MS = 1200;
let adsbFiGate = Promise.resolve();
let adsbLolDownUntil = 0;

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
  if (Date.now() < adsbLolDownUntil) {
    throw new UpstreamError("adsb.lol temporarily unavailable", 502);
  }

  const url = query.military
    ? "https://api.adsb.lol/v2/mil"
    : `https://api.adsb.lol/v2/point/${query.lat.toFixed(4)}/${query.lon.toFixed(4)}/${clampRadiusNm(query.radiusNm)}`;
  try {
    const payload = await fetchJson<RawAdsbResponse>(url, ADSB_LOL_TIMEOUT_MS);
    const aircraft = normalizeAdsbResponse(payload);
    return {
      aircraft: query.military
        ? withinRadius(aircraft, query.lat, query.lon, query.radiusNm)
        : aircraft,
      now: normalizeTimestampMs(payload.now),
    };
  } catch (error) {
    adsbLolDownUntil = Date.now() + 30_000;
    throw error;
  }
}

async function withAdsbFiGate<T>(run: () => Promise<T>): Promise<T> {
  let release: () => void = () => {};
  const previous = adsbFiGate;
  adsbFiGate = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await run();
  } finally {
    setTimeout(release, ADSB_FI_GAP_MS);
  }
}

async function fetchAdsbFi(query: FlightQuery): Promise<{ aircraft: Aircraft[]; now: number }> {
  return withAdsbFiGate(async () => {
    const url = `https://opendata.adsb.fi/api/v2/lat/${query.lat.toFixed(4)}/lon/${query.lon.toFixed(4)}/dist/${clampRadiusNm(query.radiusNm)}`;
    const payload = await fetchJson<RawAdsbResponse>(url);
    let aircraft = normalizeAdsbResponse(payload);
    if (query.military) {
      aircraft = aircraft.filter((item) => item.military);
    }
    return { aircraft, now: normalizeTimestampMs(payload.now) };
  });
}

async function fetchOpenSky(query: FlightQuery): Promise<{ aircraft: Aircraft[]; now: number }> {
  const box = openskyBbox(query.lat, query.lon, query.radiusNm);
  const url = `https://opensky-network.org/api/states/all?lamin=${box.lamin}&lomin=${box.lomin}&lamax=${box.lamax}&lomax=${box.lomax}&extended=1`;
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

export async function fetchSourceFlights(
  query: FlightQuery,
  source: DataSourceId,
): Promise<{ aircraft: Aircraft[]; now: number }> {
  const result =
    source === "adsb.lol"
      ? await fetchAdsbLol(query)
      : source === "adsb.fi"
        ? await fetchAdsbFi(query)
        : await fetchOpenSky(query);

  if (source === "opensky") {
    return { ...result, aircraft: applyAircraftIdentity(result.aircraft) };
  }

  rememberAircraftIdentity(result.aircraft);
  return { ...result, aircraft: applyAircraftIdentity(result.aircraft) };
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
    if (result.source !== "opensky") {
      rememberAircraftIdentity(result.aircraft);
    }
    const response: FlightsResponse = {
      aircraft: applyAircraftIdentity(result.aircraft),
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
