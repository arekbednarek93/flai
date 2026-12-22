import { TtlCache } from "@/lib/cache";
import { getFlights } from "@/lib/flights-service";
import {
  POLAND_SKY_QUERIES,
  buildPolandSkyFacts,
  mergeAircraftByHex,
  type PolandSkyFacts,
} from "@/lib/poland-sky";
import { getWorldSkyCounts } from "@/lib/world-sky-service";
import type { Aircraft } from "@/types/flight";

const factsCache = new TtlCache<PolandSkyFacts>(15_000);
const STALE_MS = 2 * 60_000;

export async function getPolandSkyFacts(): Promise<PolandSkyFacts> {
  const cached = factsCache.get("facts");
  if (cached) {
    return cached;
  }

  const groups: Aircraft[][] = [];
  let lastError: unknown;

  for (const query of POLAND_SKY_QUERIES) {
    try {
      const payload = await getFlights({
        lat: query.lat,
        lon: query.lon,
        radiusNm: query.radiusNm,
        military: false,
      });
      groups.push(payload.aircraft);
    } catch (error) {
      lastError = error;
    }
  }

  if (groups.length === 0) {
    const stale = factsCache.getStale("facts", STALE_MS);
    if (stale) {
      return stale;
    }
    throw lastError instanceof Error ? lastError : new Error("Poland sky data unavailable");
  }

  const facts = buildPolandSkyFacts(mergeAircraftByHex(groups));
  const world = await getWorldSkyCounts();
  const next = world ? { ...facts, ...world } : facts;
  factsCache.set("facts", next);
  return next;
}
