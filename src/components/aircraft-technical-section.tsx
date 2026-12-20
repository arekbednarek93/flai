"use client";

import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { formatNavModes } from "@/lib/telemetry-i18n";
import {
  formatAltitude,
  formatDecimal,
  formatInteger,
  formatTrack,
  formatVerticalRate,
} from "@/lib/units";
import type { Locale } from "@/lib/i18n";
import type { Aircraft, UnitSystem } from "@/types/flight";

interface AircraftTechnicalSectionProps {
  aircraft: Aircraft;
  units: UnitSystem;
}

function formatNumber(
  value: number | null | undefined,
  locale: Locale,
  digits = 0,
  suffix = "",
): string {
  if (value == null) {
    return "—";
  }
  const formatted =
    digits > 0 ? formatDecimal(value, digits, locale) : formatInteger(Math.round(value), locale);
  return `${formatted}${suffix}`;
}

function formatSource(source: string | null | undefined): string {
  if (!source) {
    return "—";
  }
  if (source.startsWith("adsb")) return "ADS-B";
  if (source.startsWith("mlat")) return "MLAT";
  if (source.startsWith("tisb")) return "TIS-B";
  return source;
}

function Metric({
  label,
  value,
  mono = false,
  unit = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  unit?: boolean;
}) {
  return (
    <div className="sp-metric">
      <dt>{label}</dt>
      <dd className={mono ? "font-mono" : ""}>{unit ? <UnitValue>{value}</UnitValue> : value}</dd>
    </div>
  );
}

export function AircraftTechnicalSection({ aircraft, units }: AircraftTechnicalSectionProps) {
  const { locale, t } = useI18n();

  return (
    <details className="sp-section sp-filter mt-3">
      <summary className="sp-kicker cursor-pointer select-none">{t("technical")}</summary>
      <dl className="mt-3 grid grid-cols-1 gap-3 text-sm min-[380px]:grid-cols-2">
        <Metric label={t("roll")} value={formatNumber(aircraft.rollDeg, locale, 1, "°")} mono />
        <Metric label={t("trackRate")} value={formatNumber(aircraft.trackRateDeg, locale, 2, "°/s")} mono />
        <Metric
          label={t("geomRate")}
          value={formatVerticalRate(aircraft.geomRateFpm ?? null, units, locale)}
          unit
        />
        <Metric label={t("magHeading")} value={formatTrack(aircraft.magHeadingDeg ?? null)} />
        <Metric
          label={t("fmsAltitude")}
          value={formatAltitude(aircraft.selectedAltitudeFmsFt ?? null, units, locale)}
          unit
        />
        <Metric
          label={t("qnh")}
          value={aircraft.navQnhHpa != null ? `${formatDecimal(aircraft.navQnhHpa, 1, locale)} hPa` : "—"}
        />
        <Metric
          label={t("tat")}
          value={aircraft.totalAirTempC != null ? `${Math.round(aircraft.totalAirTempC)}°C` : "—"}
        />
        <Metric label={t("autopilot")} value={formatNavModes(aircraft.navModes, locale)} />
        <Metric label={t("positionSource")} value={formatSource(aircraft.positionSource)} />
        <Metric
          label={t("nicNacp")}
          value={`${formatNumber(aircraft.nic, locale)} / ${formatNumber(aircraft.nacP, locale)}`}
          mono
        />
        <Metric label={t("sil")} value={formatNumber(aircraft.sil, locale)} mono />
        <Metric
          label={t("rssi")}
          value={aircraft.rssi != null ? `${formatDecimal(aircraft.rssi, 1, locale)} dBFS` : "—"}
          mono
        />
      </dl>
    </details>
  );
}
