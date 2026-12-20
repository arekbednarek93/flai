import { haversineNm } from "@/lib/geo";
import type { FlightRoute, RouteAirport } from "@/types/flight";

const CALLSIGN_PATTERN = /^[A-Z0-9]{2,8}$/;

export function normalizeCallsign(value: string | null | undefined): string | null {
  const callsign = value?.trim().toUpperCase() ?? "";
  return CALLSIGN_PATTERN.test(callsign) ? callsign : null;
}

function finiteCoord(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function normalizeAirport(raw: {
  icao?: string;
  iata?: string;
  name?: string;
  location?: string;
  municipality?: string;
  lat?: number;
  lon?: number;
  latitude?: number;
  longitude?: number;
  icao_code?: string;
  iata_code?: string;
}): RouteAirport | null {
  const lat = finiteCoord(raw.lat) ?? finiteCoord(raw.latitude);
  const lon = finiteCoord(raw.lon) ?? finiteCoord(raw.longitude);
  const icao = (raw.icao ?? raw.icao_code)?.trim().toUpperCase();
  if (!icao || lat == null || lon == null) {
    return null;
  }

  return {
    icao,
    iata: (raw.iata ?? raw.iata_code)?.trim().toUpperCase() || null,
    name: raw.name?.trim() || icao,
    city: raw.location?.trim() || raw.municipality?.trim() || null,
    lat,
    lon,
  };
}

export function pickCurrentLeg(
  airports: RouteAirport[],
  lat: number | null,
  lon: number | null,
): { origin: RouteAirport; destination: RouteAirport } | null {
  if (airports.length < 2) {
    return null;
  }
  if (lat == null || lon == null || airports.length === 2) {
    return { origin: airports[0], destination: airports[airports.length - 1] };
  }

  let bestIndex = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let index = 0; index < airports.length - 1; index += 1) {
    const origin = airports[index];
    const destination = airports[index + 1];
    const score =
      haversineNm(lat, lon, origin.lat, origin.lon) +
      haversineNm(lat, lon, destination.lat, destination.lon) -
      haversineNm(origin.lat, origin.lon, destination.lat, destination.lon);
    if (score < bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  }

  return {
    origin: airports[bestIndex],
    destination: airports[bestIndex + 1],
  };
}

export function buildFlightRoute(
  callsign: string,
  airports: RouteAirport[],
  airlineCode: string | null,
  lat: number | null,
  lon: number | null,
): FlightRoute | null {
  const leg = pickCurrentLeg(airports, lat, lon);
  if (!leg) {
    return null;
  }
  return {
    callsign,
    callsignIata: null,
    airlineCode,
    airlineName: null,
    airports,
    origin: leg.origin,
    destination: leg.destination,
  };
}

export function withCurrentLeg(
  route: FlightRoute,
  lat: number | null,
  lon: number | null,
): FlightRoute {
  const leg = pickCurrentLeg(route.airports, lat, lon);
  if (!leg) {
    return route;
  }
  return { ...route, origin: leg.origin, destination: leg.destination };
}

interface VrsRoutePayload {
  callsign?: string;
  airline_code?: string;
  airport_codes?: string;
  _airports?: Array<Record<string, unknown>>;
}

interface AdsbdbRoutePayload {
  response?: {
    flightroute?: {
      callsign?: string;
      callsign_iata?: string;
      airline?: { icao?: string; name?: string };
      origin?: Record<string, unknown>;
      destination?: Record<string, unknown>;
    };
  };
}

export function routeFromVrs(
  payload: VrsRoutePayload,
  lat: number | null,
  lon: number | null,
): FlightRoute | null {
  const callsign = normalizeCallsign(payload.callsign);
  const airports = (payload._airports ?? [])
    .map((item) => normalizeAirport(item))
    .filter((item): item is RouteAirport => item != null);
  if (!callsign) {
    return null;
  }
  return buildFlightRoute(callsign, airports, payload.airline_code ?? null, lat, lon);
}

export function routeFromAdsbdb(
  payload: AdsbdbRoutePayload,
  lat: number | null,
  lon: number | null,
): FlightRoute | null {
  const route = payload.response?.flightroute;
  const callsign = normalizeCallsign(route?.callsign);
  const origin = route?.origin ? normalizeAirport(route.origin) : null;
  const destination = route?.destination ? normalizeAirport(route.destination) : null;
  if (!callsign || !origin || !destination) {
    return null;
  }
  const built = buildFlightRoute(
    callsign,
    [origin, destination],
    route?.airline?.icao ?? null,
    lat,
    lon,
  );
  if (!built) {
    return null;
  }
  return {
    ...built,
    callsignIata: route?.callsign_iata ?? null,
    airlineName: route?.airline?.name ?? null,
  };
}
