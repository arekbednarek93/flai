import { TtlCache } from "@/lib/cache";
import {
  airlineIcaoFromCallsign,
  scheduleFromFlightPortrait,
  scheduleLegsFromPortrait,
  type ScheduleLeg,
} from "@/lib/flight-schedule";
import { fetchJson } from "@/lib/upstream";
import type { FlightRoute } from "@/types/flight";

const scheduleCache = new TtlCache<ScheduleLeg | null>(60 * 60 * 1000);
const timezoneCache = new TtlCache<string | null>(24 * 60 * 60 * 1000);

async function airportTimeZone(code: string): Promise<string | null> {
  const cached = timezoneCache.get(code);
  if (cached !== undefined) {
    return cached;
  }
  try {
    const payload = await fetchJson<{ tz?: string }>(
      `https://data.flightportrait.com/v1/airports/${encodeURIComponent(code)}`,
    );
    const timeZone = payload.tz?.trim() || null;
    timezoneCache.set(code, timeZone);
    return timeZone;
  } catch {
    timezoneCache.set(code, null);
    return null;
  }
}

export async function lookupFlightSchedule(queries: string[]): Promise<ScheduleLeg | null> {
  const candidates = [...new Set(queries.map((query) => query.trim().toUpperCase()).filter(Boolean))];
  for (const candidate of candidates) {
    try {
      const payload = await fetchJson<{
        route?: string[] | null;
        legs?: [];
      }>(`https://data.flightportrait.com/v1/flights/${encodeURIComponent(candidate)}`);
      const origin = payload.route?.[0] ?? null;
      const timeZone = origin ? await airportTimeZone(origin) : null;
      const leg = scheduleFromFlightPortrait(payload, timeZone);
      if (leg) {
        return leg;
      }
    } catch {
      continue;
    }
  }
  return null;
}

export async function scheduleForRoute(route: FlightRoute): Promise<ScheduleLeg | null> {
  const airline = route.airlineCode ?? airlineIcaoFromCallsign(route.callsign);
  const origin = route.origin.iata;
  const destination = route.destination.iata;
  if (!airline || !origin || !destination) {
    return null;
  }

  const cacheKey = `${route.callsign}:${origin}:${destination}`;
  const cached = scheduleCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  try {
    const [payload, timeZone] = await Promise.all([
      fetchJson<{ departures?: [] }>(
        `https://data.flightportrait.com/v1/airlines/${airline}/schedule/${origin}/${destination}`,
      ),
      airportTimeZone(origin),
    ]);
    const leg = scheduleLegsFromPortrait(payload, route.callsign, origin, destination, timeZone);
    scheduleCache.set(cacheKey, leg);
    return leg;
  } catch {
    scheduleCache.set(cacheKey, null);
    return null;
  }
}
