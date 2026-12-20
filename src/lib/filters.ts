import type { Aircraft, FlightFilters } from "@/types/flight";

export function matchesQuery(aircraft: Aircraft, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return [aircraft.callsign, aircraft.registration, aircraft.hex, aircraft.typeCode]
    .filter((value): value is string => Boolean(value))
    .some((value) => value.toLowerCase().includes(needle));
}

export function matchesTraffic(aircraft: Aircraft, traffic: FlightFilters["traffic"]): boolean {
  switch (traffic) {
    case "military":
      return aircraft.military;
    case "helicopter":
      return aircraft.icon === "helicopter";
    case "ground":
      return aircraft.onGround;
    case "airborne":
      return !aircraft.onGround;
    case "emergency":
      return aircraft.emergency;
    default:
      return true;
  }
}

export function matchesAltitude(aircraft: Aircraft, minAltFt: number, maxAltFt: number): boolean {
  if (aircraft.onGround) {
    return minAltFt <= 0;
  }
  if (aircraft.altBaroFt == null) {
    return true;
  }
  return aircraft.altBaroFt >= minAltFt && aircraft.altBaroFt <= maxAltFt;
}

export function filterAircraft(aircraft: Aircraft[], filters: FlightFilters): Aircraft[] {
  return aircraft.filter(
    (item) =>
      matchesQuery(item, filters.query) &&
      matchesTraffic(item, filters.traffic) &&
      matchesAltitude(item, filters.minAltFt, filters.maxAltFt),
  );
}

export function searchAircraft(aircraft: Aircraft[], query: string, limit = 8): Aircraft[] {
  const needle = query.trim();
  if (!needle) {
    return [];
  }
  return aircraft.filter((item) => matchesQuery(item, needle)).slice(0, limit);
}
