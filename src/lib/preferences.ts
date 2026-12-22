import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import type { AirportFilter } from "@/lib/airports";
import type { UnitSystem } from "@/types/flight";

const LOCALES = new Set<Locale>(["pl", "en", "de", "uk", "cs", "es", "fr", "it"]);
const UNITS = new Set<UnitSystem>(["aviation", "metric"]);
const AIRPORT_FILTERS = new Set<AirportFilter>(["all", "civilian", "military", "off"]);
export const AIRPORT_SCOPE_VERSION = 2;

function migrateAirportFilter(raw: Record<string, unknown>): AirportFilter {
  const stored = raw.airportFilter as AirportFilter;
  if (!AIRPORT_FILTERS.has(stored)) {
    return "civilian";
  }
  if (raw.airportScopeVersion !== AIRPORT_SCOPE_VERSION && stored === "all") {
    return "civilian";
  }
  return stored;
}

export function normalizeAltitudeRange(
  minAltFt: number,
  maxAltFt: number,
): { minAltFt: number; maxAltFt: number } {
  return {
    minAltFt: Math.min(minAltFt, maxAltFt),
    maxAltFt: Math.max(minAltFt, maxAltFt),
  };
}

export function sanitizePreferences(value: unknown): {
  locale: Locale;
  units: UnitSystem;
  airportFilter: AirportFilter;
  skyFactsEnabled: boolean;
  atcBoundaries: boolean;
} {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    locale: LOCALES.has(raw.locale as Locale) ? (raw.locale as Locale) : DEFAULT_LOCALE,
    units: UNITS.has(raw.units as UnitSystem) ? (raw.units as UnitSystem) : "aviation",
    airportFilter: migrateAirportFilter(raw),
    skyFactsEnabled: raw.skyFactsEnabled !== false,
    atcBoundaries: raw.atcBoundaries === true,
  };
}
