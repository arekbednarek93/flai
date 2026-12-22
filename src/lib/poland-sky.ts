import type { Aircraft } from "@/types/flight";

export const POLAND_SKY_QUERIES = [
  { lat: 52.1, lon: 19.4, radiusNm: 250 },
  { lat: 51.05, lon: 15.6, radiusNm: 140 },
] as const;

const POLAND_OUTLINE: Array<[number, number]> = [
  [14.12, 53.92],
  [14.75, 54.45],
  [16.4, 54.55],
  [18.3, 54.84],
  [19.7, 54.45],
  [22.8, 54.36],
  [23.55, 53.9],
  [24.15, 52.3],
  [23.65, 50.45],
  [22.75, 49.0],
  [20.1, 49.0],
  [18.0, 49.45],
  [16.05, 50.05],
  [14.82, 50.87],
  [14.12, 51.95],
  [14.35, 53.05],
];

export interface PolandSkyFacts {
  airborne: number;
  onGround: number;
  military: number;
  helicopters: number;
  cargo: number;
  emergency: number;
  worldAirborne: number | null;
  worldTracked: number | null;
  euAirborne: number | null;
  euTracked: number | null;
  highest: Aircraft | null;
  fastest: Aircraft | null;
  lowest: Aircraft | null;
  climbing: Aircraft | null;
  descending: Aircraft | null;
}

export function isInsidePoland(lat: number, lon: number): boolean {
  let inside = false;
  for (let index = 0, previous = POLAND_OUTLINE.length - 1; index < POLAND_OUTLINE.length; previous = index, index += 1) {
    const [lonA, latA] = POLAND_OUTLINE[index];
    const [lonB, latB] = POLAND_OUTLINE[previous];
    const intersects =
      latA > lat !== latB > lat &&
      lon < ((lonB - lonA) * (lat - latA)) / (latB - latA) + lonA;
    if (intersects) {
      inside = !inside;
    }
  }
  return inside;
}

export function aircraftFactLabel(aircraft: Aircraft): string {
  return aircraft.callsign ?? aircraft.registration ?? aircraft.hex.toUpperCase();
}

export function mergeAircraftByHex(groups: Aircraft[][]): Aircraft[] {
  const seen = new Set<string>();
  const merged: Aircraft[] = [];
  for (const group of groups) {
    for (const aircraft of group) {
      if (seen.has(aircraft.hex)) {
        continue;
      }
      seen.add(aircraft.hex);
      merged.push(aircraft);
    }
  }
  return merged;
}

function pickExtreme(
  aircraft: Aircraft[],
  score: (item: Aircraft) => number | null,
  direction: "max" | "min",
): Aircraft | null {
  let winner: Aircraft | null = null;
  let best = direction === "max" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;

  for (const item of aircraft) {
    const value = score(item);
    if (value == null) {
      continue;
    }
    if ((direction === "max" && value > best) || (direction === "min" && value < best)) {
      winner = item;
      best = value;
    }
  }

  return winner;
}

const MAX_PLAUSIBLE_SPEED_KT = 700;

function plausibleSpeedKt(speedKt: number | null): number | null {
  if (speedKt == null || !Number.isFinite(speedKt) || speedKt < 0 || speedKt > MAX_PLAUSIBLE_SPEED_KT) {
    return null;
  }
  return speedKt;
}

export function buildPolandSkyFacts(aircraft: Aircraft[]): PolandSkyFacts {
  const overPoland = aircraft.filter((item) => isInsidePoland(item.lat, item.lon));
  const airborne = overPoland.filter((item) => !item.onGround);
  const climbing = airborne.filter((item) => (item.verticalRateFpm ?? 0) > 200);
  const descending = airborne.filter((item) => (item.verticalRateFpm ?? 0) < -200);

  return {
    airborne: airborne.length,
    onGround: overPoland.length - airborne.length,
    military: airborne.filter((item) => item.military).length,
    helicopters: overPoland.filter((item) => item.icon === "helicopter").length,
    cargo: airborne.filter((item) => item.cargo).length,
    emergency: overPoland.filter((item) => item.emergency).length,
    worldAirborne: null,
    worldTracked: null,
    euAirborne: null,
    euTracked: null,
    highest: pickExtreme(airborne, (item) => item.altBaroFt, "max"),
    fastest: pickExtreme(airborne, (item) => plausibleSpeedKt(item.groundSpeedKt), "max"),
    lowest: pickExtreme(airborne, (item) => item.altBaroFt, "min"),
    climbing: pickExtreme(climbing, (item) => item.verticalRateFpm, "max"),
    descending: pickExtreme(descending, (item) => item.verticalRateFpm, "min"),
  };
}
