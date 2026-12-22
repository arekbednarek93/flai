import { readFile } from "node:fs/promises";
import path from "node:path";
import { TtlCache } from "@/lib/cache";
import type { CountryCollection } from "@/lib/country-geo";
import { normalizeOpenSkyStates } from "@/lib/normalize";
import { fetchJson } from "@/lib/upstream";
import { countWorldSky, type WorldSkyCounts } from "@/lib/world-sky";

const worldCache = new TtlCache<WorldSkyCounts>(60_000);
const STALE_MS = 5 * 60_000;

let countriesPromise: Promise<CountryCollection> | null = null;

function loadCountries(): Promise<CountryCollection> {
  countriesPromise ??= readFile(path.join(process.cwd(), "public/geo/countries.json"), "utf8").then(
    (raw) => JSON.parse(raw) as CountryCollection,
  );
  return countriesPromise;
}

export async function getWorldSkyCounts(): Promise<WorldSkyCounts | null> {
  const cached = worldCache.get("world");
  if (cached) {
    return cached;
  }

  try {
    const [payload, countries] = await Promise.all([
      fetchJson<{ states?: unknown }>("https://opensky-network.org/api/states/all", 12_000),
      loadCountries(),
    ]);
    const counts = countWorldSky(normalizeOpenSkyStates(payload.states), countries);
    worldCache.set("world", counts);
    return counts;
  } catch {
    return worldCache.getStale("world", STALE_MS) ?? null;
  }
}
