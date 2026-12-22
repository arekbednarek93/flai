import type { Aircraft, FlightFilters, TrafficKind, TrafficLayer } from "@/types/flight";

export function matchesQuery(aircraft: Aircraft, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }

  return [aircraft.callsign, aircraft.registration, aircraft.hex, aircraft.typeCode]
    .filter((value): value is string => Boolean(value))
    .some((value) => value.toLowerCase().includes(needle));
}

export function matchesKind(aircraft: Aircraft, kind: TrafficKind): boolean {
  switch (kind) {
    case "military":
      return aircraft.military;
    case "helicopter":
      return aircraft.icon === "helicopter";
    case "cargo":
      return aircraft.cargo;
    default:
      return true;
  }
}

export function matchesLayers(
  aircraft: Aircraft,
  layers: Pick<FlightFilters, "showAirborne" | "showGround" | "showEmergency">,
): boolean {
  if (aircraft.emergency) {
    return layers.showEmergency;
  }
  if (aircraft.onGround) {
    return layers.showGround;
  }
  return layers.showAirborne;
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
      matchesKind(item, filters.kind) &&
      matchesLayers(item, filters) &&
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

export function activeFilterCount(filters: FlightFilters): number {
  let count = 0;
  if (filters.kind !== "all") {
    count += 1;
  }
  if (!filters.showAirborne) {
    count += 1;
  }
  if (filters.showGround) {
    count += 1;
  }
  if (filters.showEmergency) {
    count += 1;
  }
  if (filters.minAltFt !== 0 || filters.maxAltFt !== 50_000) {
    count += 1;
  }
  return count;
}

export function layerEnabled(filters: FlightFilters, layer: TrafficLayer): boolean {
  if (layer === "airborne") {
    return filters.showAirborne;
  }
  if (layer === "ground") {
    return filters.showGround;
  }
  return filters.showEmergency;
}
