import { localeTag, t, type Locale } from "@/lib/i18n";
import type { UnitSystem } from "@/types/flight";

export function formatInteger(value: number, locale: Locale = "pl"): string {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}

export function formatDecimal(value: number, digits: number, locale: Locale = "pl"): string {
  return new Intl.NumberFormat(localeTag(locale), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatTime(timestamp: number, locale: Locale = "pl"): string {
  return new Intl.DateTimeFormat(localeTag(locale), {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(timestamp);
}

export function formatAltitude(
  feet: number | null,
  units: UnitSystem,
  locale: Locale = "pl",
): string {
  if (feet == null) {
    return "—";
  }
  if (units === "metric") {
    return `${formatInteger(Math.round(feet * 0.3048), locale)} ${t(locale, "altitudeAmsl")}`;
  }
  return `${formatInteger(Math.round(feet), locale)} ft`;
}

export function formatSpeed(
  knots: number | null,
  units: UnitSystem,
  locale: Locale = "pl",
): string {
  if (knots == null) {
    return "—";
  }
  if (units === "metric") {
    return `${formatInteger(Math.round(knots * 1.852), locale)} km/h`;
  }
  return `${formatInteger(Math.round(knots), locale)} kt`;
}

export function formatDistanceNm(nm: number, units: UnitSystem, locale: Locale = "pl"): string {
  if (units === "metric") {
    return `${formatDecimal(nm * 1.852, 1, locale)} km`;
  }
  return `${formatDecimal(nm, 1, locale)} NM`;
}

export function formatVerticalRate(
  fpm: number | null,
  units: UnitSystem,
  locale: Locale = "pl",
): string {
  if (fpm == null) {
    return "—";
  }
  const sign = fpm > 0 ? "+" : "";
  if (units === "metric") {
    return `${sign}${formatDecimal(fpm * 0.00508, 1, locale)} m/s`;
  }
  return `${sign}${formatInteger(Math.round(fpm), locale)} ft/min`;
}

export function unitSystemLabel(units: UnitSystem, locale: Locale = "pl"): string {
  return units === "metric" ? `${t(locale, "altitudeAmsl")} / km/h / km` : "ft / kt / NM";
}

export function altitudeBandLabel(
  band: "ground" | "low" | "cruise" | "high",
  units: UnitSystem,
  locale: Locale = "pl",
): string {
  if (band === "ground") {
    return t(locale, "ground");
  }
  if (units === "metric") {
    if (band === "low") return `< ${formatInteger(3048, locale)} m`;
    if (band === "cruise") return `${formatInteger(3048, locale)}–${formatInteger(9144, locale)} m`;
    return `> ${formatInteger(9144, locale)} m`;
  }
  if (band === "low") return `< ${formatInteger(10000, locale)} ft`;
  if (band === "cruise") return `${formatInteger(10, locale)}–${formatInteger(30000, locale)} ft`;
  return `> ${formatInteger(30000, locale)} ft`;
}

export function altitudeBandShortLabel(
  band: "ground" | "low" | "cruise" | "high",
  units: UnitSystem,
  locale: Locale = "pl",
): string {
  if (band === "ground") {
    return t(locale, "groundShort");
  }
  if (units === "metric") {
    if (band === "low") return "<3 km";
    if (band === "cruise") return "3–9 km";
    return ">9 km";
  }
  if (band === "low") return "<10k";
  if (band === "cruise") return "10–30k";
  return ">30k";
}

export function formatTrack(track: number | null): string {
  if (track == null) {
    return "—";
  }
  return `${Math.round(track)}°`;
}

export function formatCoord(value: number, digits = 4, locale: Locale = "pl"): string {
  return formatDecimal(value, digits, locale);
}

export function nextUnitSystem(units: UnitSystem): UnitSystem {
  return units === "aviation" ? "metric" : "aviation";
}
