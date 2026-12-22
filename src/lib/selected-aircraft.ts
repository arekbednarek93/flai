import type { Aircraft } from "@/types/flight";

export function mergeSelectedAircraft(
  previous: Aircraft | null,
  next: Aircraft | null,
): Aircraft | null {
  if (!next) {
    return previous;
  }
  if (!previous || previous.hex !== next.hex) {
    return next;
  }

  const sparse = next.registration == null && next.typeCode == null;
  return {
    ...previous,
    ...next,
    callsign: next.callsign ?? previous.callsign,
    registration: next.registration ?? previous.registration,
    typeCode: next.typeCode ?? previous.typeCode,
    description: next.description ?? previous.description,
    operator: sparse ? previous.operator ?? next.operator : next.operator ?? previous.operator,
    cargo: sparse ? previous.cargo || next.cargo : next.cargo,
    icon: next.typeCode ? next.icon : previous.icon,
  };
}

function quadrantCounts(
  aircraft: Aircraft[],
  lat: number,
  lon: number,
): [number, number, number, number] {
  const counts: [number, number, number, number] = [0, 0, 0, 0];
  for (const item of aircraft) {
    const north = item.lat >= lat ? 0 : 2;
    const east = item.lon >= lon ? 0 : 1;
    counts[north + east] += 1;
  }
  return counts;
}

export function stabilizeFleet(
  previous: Aircraft[],
  next: Aircraft[],
  radiusGrewOrHeld: boolean,
  viewport?: { lat: number; lon: number; radiusNm: number },
): Aircraft[] {
  const identified = preserveFleetIdentity(previous, next);
  const previousQuadrants = viewport ? quadrantCounts(previous, viewport.lat, viewport.lon) : null;
  const nextQuadrants = viewport ? quadrantCounts(identified, viewport.lat, viewport.lon) : null;
  const lostRegion = Boolean(
    previousQuadrants &&
      nextQuadrants &&
      previousQuadrants.some((count, index) => count >= 8 && nextQuadrants[index]! < count * 0.35),
  );
  if (
    !radiusGrewOrHeld ||
    previous.length < 16 ||
    (!lostRegion && identified.length >= Math.max(12, previous.length * 0.35))
  ) {
    return identified;
  }

  const nextByHex = new Map(identified.map((item) => [item.hex, item]));
  const merged = previous.map((item) => nextByHex.get(item.hex) ?? item);
  const seen = new Set(merged.map((item) => item.hex));
  for (const item of identified) {
    if (!seen.has(item.hex)) {
      merged.push(item);
    }
  }
  return merged;
}

export function preserveFleetIdentity(previous: Aircraft[], next: Aircraft[]): Aircraft[] {
  if (previous.length === 0) {
    return next;
  }

  const previousByHex = new Map(previous.map((item) => [item.hex, item]));
  return next.map((item) => {
    const before = previousByHex.get(item.hex);
    if (!before || item.icon !== "unknown" || before.icon === "unknown") {
      return item;
    }
    return {
      ...item,
      registration: item.registration ?? before.registration,
      typeCode: item.typeCode ?? before.typeCode,
      description: item.description ?? before.description,
      icon: before.icon,
      military: item.military || before.military,
      cargo: item.cargo || before.cargo,
    };
  });
}

export function isSameSelectedAircraft(
  left: Aircraft | null,
  right: Aircraft | null,
): boolean {
  if (left === right) {
    return true;
  }
  if (!left || !right) {
    return false;
  }
  return JSON.stringify(left) === JSON.stringify(right);
}
