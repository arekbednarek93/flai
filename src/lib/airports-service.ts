import { parseOurAirportsCsv, type MapAirport } from "@/lib/airports";
import { TtlCache } from "@/lib/cache";

const AIRPORTS_URL = "https://davidmegginson.github.io/ourairports-data/airports.csv";
const airportsCache = new TtlCache<MapAirport[]>(24 * 60 * 60 * 1000);

async function fetchAirportsCsv(): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(AIRPORTS_URL, {
      signal: controller.signal,
      headers: {
        Accept: "text/csv",
        "User-Agent": "FLAI/0.1 (+https://github.com/flai)",
      },
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`OurAirports ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function getAirportCatalog(): Promise<MapAirport[]> {
  const cached = airportsCache.get("catalog");
  if (cached) {
    return cached;
  }

  try {
    const airports = parseOurAirportsCsv(await fetchAirportsCsv());
    airportsCache.set("catalog", airports);
    return airports;
  } catch (error) {
    const stale = airportsCache.getStale("catalog", 7 * 24 * 60 * 60 * 1000);
    if (stale) {
      return stale;
    }
    throw error;
  }
}
