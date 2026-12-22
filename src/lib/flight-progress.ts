import { haversineNm } from "@/lib/geo";
import type { Locale } from "@/lib/i18n";
import type { FlightRoute } from "@/types/flight";

export interface RouteProgress {
  flownNm: number;
  remainingNm: number;
  percent: number;
  etaMinutes: number | null;
}

export function routeProgress(
  route: FlightRoute,
  lat: number,
  lon: number,
  groundSpeedKt: number | null,
): RouteProgress {
  const flownNm = haversineNm(route.origin.lat, route.origin.lon, lat, lon);
  const remainingNm = haversineNm(lat, lon, route.destination.lat, route.destination.lon);
  const total = flownNm + remainingNm;
  const percent = total > 0 ? Math.min(1, Math.max(0, flownNm / total)) : 0;
  const etaMinutes =
    groundSpeedKt != null && groundSpeedKt > 40 ? (remainingNm / groundSpeedKt) * 60 : null;

  return { flownNm, remainingNm, percent, etaMinutes };
}

export function formatEta(minutes: number | null, locale: Locale = "pl"): string {
  if (minutes == null || !Number.isFinite(minutes)) {
    return "—";
  }
  const rounded = Math.max(0, Math.round(minutes));
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  const hourLabel = locale === "pl" ? "godz." : locale === "de" ? "Std." : locale === "cs" ? "h" : "h";
  if (hours === 0) {
    return `${mins} min`;
  }
  return `${hours} ${hourLabel} ${mins} min`;
}
