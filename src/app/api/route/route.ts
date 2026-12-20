import { TtlCache } from "@/lib/cache";
import { normalizeCallsign, routeFromAdsbdb, routeFromVrs } from "@/lib/route";
import { fetchJson } from "@/lib/upstream";
import type { RouteResponse } from "@/types/flight";

const routeCache = new TtlCache<RouteResponse>(24 * 60 * 60 * 1000);

function parseCoord(value: string | null): number | null {
  if (value == null || value === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const callsign = normalizeCallsign(url.searchParams.get("callsign"));
  const lat = parseCoord(url.searchParams.get("lat"));
  const lon = parseCoord(url.searchParams.get("lon"));

  if (!callsign) {
    return Response.json({ route: null } satisfies RouteResponse);
  }

  const cacheKey = callsign;
  const cached = routeCache.get(cacheKey);
  if (cached) {
    return Response.json(cached);
  }

  let route = null;
  try {
    const prefix = callsign.slice(0, 2);
    const payload = await fetchJson<Record<string, unknown>>(
      `https://vrs-standing-data.adsb.lol/routes/${prefix}/${callsign}.json`,
    );
    route = routeFromVrs(payload, lat, lon);
  } catch {
    route = null;
  }

  if (!route) {
    try {
      const payload = await fetchJson<Record<string, unknown>>(
        `https://api.adsbdb.com/v0/callsign/${callsign}`,
      );
      route = routeFromAdsbdb(payload, lat, lon);
    } catch {
      route = null;
    }
  }

  const response: RouteResponse = { route };
  routeCache.set(cacheKey, response);
  return Response.json(response);
}
