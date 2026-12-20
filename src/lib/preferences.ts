import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import type { AirportFilter } from "@/lib/airports";
import type { UnitSystem } from "@/types/flight";

const LOCALES = new Set<Locale>(["pl", "en"]);
const UNITS = new Set<UnitSystem>(["aviation", "metric"]);
const AIRPORT_FILTERS = new Set<AirportFilter>(["all", "civilian", "military", "off"]);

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
} {
  const raw = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    locale: LOCALES.has(raw.locale as Locale) ? (raw.locale as Locale) : DEFAULT_LOCALE,
    units: UNITS.has(raw.units as UnitSystem) ? (raw.units as UnitSystem) : "aviation",
    airportFilter: AIRPORT_FILTERS.has(raw.airportFilter as AirportFilter)
      ? (raw.airportFilter as AirportFilter)
      : "all",
  };
}
