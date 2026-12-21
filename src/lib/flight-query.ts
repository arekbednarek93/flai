import { normalizeCallsign } from "@/lib/route";

export interface FlightRouteHint {
  callsign?: string | null;
  callsignIata?: string | null;
  airlineIcao?: string | null;
}

export function normalizeFlightQuery(value: string | null | undefined): string | null {
  const query = value?.trim().toUpperCase().replace(/\s+/g, "") ?? "";
  if (!/^[A-Z0-9-]{2,10}$/.test(query)) {
    return null;
  }
  return query;
}

export function looksLikeFlightNumber(query: string): boolean {
  return /^[A-Z0-9]{2,3}\d{1,4}[A-Z]{0,2}$/.test(query.replace(/-/g, ""));
}

export function looksLikeRegistration(query: string): boolean {
  return query.includes("-") || (!looksLikeFlightNumber(query) && /^[A-Z0-9]{4,7}$/.test(query));
}

export function flightLookupCandidates(
  query: string,
  route: FlightRouteHint | null,
): string[] {
  const candidates: string[] = [];
  const add = (value: string | null | undefined) => {
    const normalized = normalizeCallsign(value?.replace(/-/g, "") ?? null);
    if (normalized && !candidates.includes(normalized)) {
      candidates.push(normalized);
    }
  };

  add(query);
  add(route?.callsign);
  if (route?.airlineIcao && query.length > 2) {
    add(`${route.airlineIcao}${query.slice(2)}`);
  }
  return candidates;
}

export function flightSharePath(query: string): string {
  return `/?flight=${encodeURIComponent(query)}`;
}
