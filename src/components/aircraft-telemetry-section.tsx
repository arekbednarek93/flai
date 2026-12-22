"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { formatAircraftCategory } from "@/lib/telemetry-i18n";
import {
  formatAltitude,
  formatCoord,
  formatDecimal,
  formatDistanceNm,
  formatSpeed,
  formatTrack,
  formatVerticalRate,
} from "@/lib/units";
import type { Aircraft, UnitSystem } from "@/types/flight";

interface AircraftTelemetrySectionProps {
  aircraft: Aircraft;
  units: UnitSystem;
  operator: string;
  emergency: string | null;
  distanceNm: number;
  distanceLabel: string;
}

function Metric({
  label,
  value,
  mono = false,
  danger = false,
  unit = false,
}: {
  label: string;
  value: ReactNode;
  mono?: boolean;
  danger?: boolean;
  unit?: boolean;
}) {
  return (
    <div className="sp-metric">
      <dt>{label}</dt>
      <dd className={`${mono ? "font-mono" : ""} ${danger ? "font-semibold text-red-400" : ""}`}>
        {unit ? <UnitValue>{value}</UnitValue> : value}
      </dd>
    </div>
  );
}

export function AircraftTelemetrySection({
  aircraft,
  units,
  operator,
  emergency,
  distanceNm,
  distanceLabel,
}: AircraftTelemetrySectionProps) {
  const { locale, t } = useI18n();
  const climbing = (aircraft.verticalRateFpm ?? 0) > 150;
  const descending = (aircraft.verticalRateFpm ?? 0) < -150;

  return (
    <div className="space-y-3">
      <section className="sp-section">
        <p className="sp-kicker">{t("identity")}</p>
        <dl className="mt-2 grid grid-cols-1 gap-3 text-sm min-[380px]:grid-cols-2">
          <Metric label={t("icaoHex")} value={aircraft.hex.toUpperCase()} mono />
          <Metric label={t("operator")} value={operator} />
          <Metric label={t("status")} value={aircraft.onGround ? t("onGround") : t("airborne")} />
          <Metric label={t("category")} value={formatAircraftCategory(aircraft.category, locale)} />
          <Metric
            label={t("squawk")}
            value={`${aircraft.squawk ?? "—"}${emergency ? ` · ${emergency}` : ""}`}
            danger={Boolean(emergency)}
          />
          <Metric label={t("military")} value={aircraft.military ? t("yes") : t("no")} />
          <Metric label={t("cargo")} value={aircraft.cargo ? t("yes") : t("no")} />
        </dl>
      </section>

      <section className="sp-section">
        <p className="sp-kicker">{t("flight")}</p>
        <dl className="mt-2 grid grid-cols-1 gap-3 text-sm min-[380px]:grid-cols-2">
          <Metric label={t("altitudeBaro")} value={formatAltitude(aircraft.altBaroFt, units, locale)} unit />
          <Metric label={t("altitudeGeom")} value={formatAltitude(aircraft.altGeomFt, units, locale)} unit />
          <Metric label={t("groundSpeed")} value={formatSpeed(aircraft.groundSpeedKt, units, locale)} unit />
          <div className="sp-metric">
            <dt>{t("verticalRate")}</dt>
            <dd className="flex items-center gap-1">
              {climbing ? <ArrowUpRight aria-hidden="true" size={14} /> : null}
              {descending ? <ArrowDownRight aria-hidden="true" size={14} /> : null}
              <UnitValue>{formatVerticalRate(aircraft.verticalRateFpm, units, locale)}</UnitValue>
            </dd>
          </div>
          <Metric
            label={t("iasTas")}
            value={`${formatSpeed(aircraft.indicatedAirspeedKt ?? null, units, locale)} / ${formatSpeed(aircraft.trueAirspeedKt ?? null, units, locale)}`}
            unit
          />
          <Metric
            label={t("mach")}
            value={aircraft.mach != null ? formatDecimal(aircraft.mach, 3, locale) : "—"}
          />
          <Metric
            label={t("selectedAlt")}
            value={formatAltitude(aircraft.selectedAltitudeFt ?? null, units, locale)}
            unit
          />
          <Metric
            label={t("lastPosition")}
            value={
              aircraft.seenPosSec != null
                ? `${formatDecimal(aircraft.seenPosSec, 1, locale)} ${t("secondsAgo")}`
                : "—"
            }
          />
        </dl>
      </section>

      <section className="sp-section">
        <p className="sp-kicker">{t("navigation")}</p>
        <dl className="mt-2 grid grid-cols-1 gap-3 text-sm min-[380px]:grid-cols-2">
          <Metric label={t("track")} value={formatTrack(aircraft.trackDeg)} />
          <Metric label={t("heading")} value={formatTrack(aircraft.headingDeg ?? null)} />
          <Metric label={t("navHeading")} value={formatTrack(aircraft.navHeadingDeg)} />
          <Metric label={t("latitude")} value={formatCoord(aircraft.lat, 4, locale)} mono />
          <Metric label={t("longitude")} value={formatCoord(aircraft.lon, 4, locale)} mono />
          <Metric label={distanceLabel} value={formatDistanceNm(distanceNm, units, locale)} unit />
        </dl>
      </section>

      <section className="sp-section">
        <p className="sp-kicker">{t("environment")}</p>
        <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
          <Metric
            label={t("wind")}
            value={
              aircraft.windDirectionDeg != null && aircraft.windSpeedKt != null
                ? `${Math.round(aircraft.windDirectionDeg)}° / ${formatSpeed(aircraft.windSpeedKt, units, locale)}`
                : "—"
            }
            unit={aircraft.windDirectionDeg != null && aircraft.windSpeedKt != null}
          />
          <Metric
            label={t("outsideTemp")}
            value={
              aircraft.outsideAirTempC != null ? `${Math.round(aircraft.outsideAirTempC)}°C` : "—"
            }
          />
        </dl>
      </section>
    </div>
  );
}
