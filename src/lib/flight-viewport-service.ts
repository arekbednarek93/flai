import { TtlCache } from "@/lib/cache";
import { coverageQueries } from "@/lib/flight-coverage";
import { fetchSourceFlights, getFlights } from "@/lib/flights-service";
import { clampViewportRadiusNm, haversineNm } from "@/lib/geo";
import { mergeAircraftByHex } from "@/lib/poland-sky";
import { UpstreamError } from "@/lib/upstream";
import type { Aircraft, DataSourceId, FlightsResponse } from "@/types/flight";

const viewportCache = new TtlCache<FlightsResponse>(12_000);
const tileCache = new TtlCache<{ aircraft: Aircraft[]; now: number }>(20_000);
const STALE_MS = 45_000;
const sourcePausedUntil = new Map<DataSourceId, number>();

interface ViewportFlightQuery {
  lat: number;
  lon: number;
  radiusNm: number;
  military: boolean;
}

function toResponse(
  aircraft: Aircraft[],
  source: DataSourceId,
  now: number,
  query: ViewportFlightQuery,
): FlightsResponse {
  return {
    aircraft: aircraft.filter(
      (item) => haversineNm(query.lat, query.lon, item.lat, item.lon) <= query.radiusNm,
    ),
    source,
    fetchedAt: Date.now(),
    now,
    cached: false,
  };
}

function sourcePaused(source: DataSourceId): boolean {
  return Date.now() < (sourcePausedUntil.get(source) ?? 0);
}

function pauseSource(source: DataSourceId, ms: number): void {
  sourcePausedUntil.set(source, Date.now() + ms);
}

async function fetchCachedTile(
  tile: { lat: number; lon: number; radiusNm: number },
  source: "adsb.lol" | "adsb.fi",
): Promise<{ aircraft: Aircraft[]; now: number }> {
  const key = `${source}:${tile.lat.toFixed(2)}:${tile.lon.toFixed(2)}:${tile.radiusNm}`;
  const cached = tileCache.get(key);
  if (cached) {
    return cached;
  }
  if (sourcePaused(source)) {
    throw new UpstreamError(`Upstream paused for ${source}`, 429);
  }

  try {
    const payload = await fetchSourceFlights(
      { lat: tile.lat, lon: tile.lon, radiusNm: tile.radiusNm, military: false },
      source,
    );
    tileCache.set(key, payload);
    return payload;
  } catch (error) {
    if (!(error instanceof UpstreamError && error.status === 429)) {
      pauseSource(source, 30_000);
    }
    throw error;
  }
}

async function fetchTiles(
  tiles: Array<{ lat: number; lon: number; radiusNm: number }>,
  source: "adsb.lol" | "adsb.fi",
): Promise<Array<{ aircraft: Aircraft[]; now: number } | null>> {
  const pages: Array<{ aircraft: Aircraft[]; now: number } | null> = [];

  for (const tile of tiles) {
    const cached = tileCache.get(
      `${source}:${tile.lat.toFixed(2)}:${tile.lon.toFixed(2)}:${tile.radiusNm}`,
    );
    if (cached) {
      pages.push(cached);
      continue;
    }
    if (sourcePaused(source)) {
      pages.push(null);
      continue;
    }
    try {
      pages.push(await fetchCachedTile(tile, source));
    } catch (error) {
      if (source === "adsb.fi" && error instanceof UpstreamError && error.status === 429) {
        try {
          pages.push(await fetchCachedTile(tile, source));
          continue;
        } catch {
          pauseSource(source, 15_000);
          pages.push(null);
          continue;
        }
      }
      if (error instanceof UpstreamError && error.status === 429) {
        pauseSource(source, 15_000);
      }
      pages.push(null);
    }
  }

  return pages;
}

async function fetchCoveredTiles(
  query: ViewportFlightQuery,
): Promise<{ response: FlightsResponse; complete: boolean } | null> {
  const tiles = coverageQueries(query.lat, query.lon, query.radiusNm).sort(
    (left, right) =>
      haversineNm(query.lat, query.lon, left.lat, left.lon) -
      haversineNm(query.lat, query.lon, right.lat, right.lon),
  );
  const primary = sourcePaused("adsb.lol") ? tiles.map(() => null) : await fetchTiles(tiles, "adsb.lol");
  const missing = tiles.filter((_, index) => primary[index] == null);
  const secondary = missing.length > 0 ? await fetchTiles(missing, "adsb.fi") : [];
  const pages = [
    ...primary.filter((page) => page != null),
    ...secondary.filter((page) => page != null),
  ];
  if (pages.length === 0) {
    return null;
  }

  const covered = primary.filter((page) => page != null).length + secondary.filter((page) => page != null).length;
  const source = primary.some((page) => page != null) ? "adsb.lol" : "adsb.fi";
  return {
    complete: covered === tiles.length,
    response: toResponse(
      mergeAircraftByHex(pages.map((page) => page.aircraft)),
      source,
      pages[0]?.now ?? Date.now(),
      query,
    ),
  };
}

async function fillMissingAircraft(
  query: ViewportFlightQuery,
  current: FlightsResponse,
): Promise<FlightsResponse> {
  try {
    const payload = await fetchSourceFlights(
      { lat: query.lat, lon: query.lon, radiusNm: query.radiusNm, military: false },
      "opensky",
    );
    const known = new Set(current.aircraft.map((item) => item.hex));
    return toResponse(
      mergeAircraftByHex([
        current.aircraft,
        payload.aircraft.filter((item) => !known.has(item.hex)),
      ]),
      current.source,
      current.now,
      query,
    );
  } catch {
    return current;
  }
}

export async function getViewportFlights(query: ViewportFlightQuery): Promise<FlightsResponse> {
  const radiusNm = clampViewportRadiusNm(query.radiusNm);
  const viewport = { ...query, radiusNm };
  const cacheKey = [
    viewport.military ? "mil" : "view",
    viewport.lat.toFixed(2),
    viewport.lon.toFixed(2),
    viewport.radiusNm,
  ].join(":");
  const cached = viewportCache.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  if (query.military || radiusNm <= 250) {
    const payload = await getFlights({
      lat: query.lat,
      lon: query.lon,
      radiusNm,
      military: query.military,
    });
    viewportCache.set(cacheKey, payload);
    return payload;
  }

  try {
    const tiled = await fetchCoveredTiles(viewport);
    if (tiled) {
      const filled = tiled.complete
        ? tiled.response
        : await fillMissingAircraft(viewport, tiled.response);
      const complete = tiled.complete || filled.aircraft.length > tiled.response.aircraft.length;
      const stale = viewportCache.getStale(cacheKey, STALE_MS);
      const response =
        !complete && stale
          ? toResponse(
              mergeAircraftByHex([filled.aircraft, stale.aircraft]),
              filled.source,
              filled.now,
              viewport,
            )
          : filled;
      if (complete || response.aircraft.length > filled.aircraft.length) {
        viewportCache.set(cacheKey, response);
      }
      return response;
    }

    const payload = await fetchSourceFlights(
      { lat: query.lat, lon: query.lon, radiusNm, military: false },
      "opensky",
    );
    const response = toResponse(payload.aircraft, "opensky", payload.now, viewport);
    viewportCache.set(cacheKey, response);
    return response;
  } catch {
    const stale = viewportCache.getStale(cacheKey, STALE_MS);
    if (stale) {
      return { ...stale, cached: true };
    }
    try {
      return await getFlights({
        lat: query.lat,
        lon: query.lon,
        radiusNm: Math.min(250, radiusNm),
        military: false,
      });
    } catch {
      throw Object.assign(new Error("Unable to fetch live flights"), { status: 502 });
    }
  }
}
