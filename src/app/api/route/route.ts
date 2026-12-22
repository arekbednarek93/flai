import { TtlCache } from "@/lib/cache";
import { scheduleForRoute } from "@/lib/flight-schedule-service";
import { normalizeCallsign, routeFromAdsbdb, routeFromVrs } from "@/lib/route";
import { fetchJson } from "@/lib/upstream";
import type { FlightRoute, RouteResponse } from "@/types/flight";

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
    return Response.json({
      route: cached.route ? await withSchedule(cached.route) : null,
    } satisfies RouteResponse);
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

  routeCache.set(cacheKey, { route });
  return Response.json({
    route: route ? await withSchedule(route) : null,
  } satisfies RouteResponse);
}

async function withSchedule(route: FlightRoute): Promise<FlightRoute> {
  const legs = await Promise.all(
    route.airports.slice(0, -1).map((origin, index) =>
      scheduleForRoute({
        ...route,
        origin,
        destination: route.airports[index + 1]!,
      }),
    ),
  );
  const schedule = legs.filter((leg) => leg != null);
  return schedule.length > 0 ? { ...route, schedule } : route;
}
