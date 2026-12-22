"use client";

import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { BAND_COLORS } from "@/lib/aircraft-icons";
import { altitudeBandLabel, altitudeBandShortLabel } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";

const ITEMS = ["ground", "low", "cruise", "high"] as const;

export function AltitudeLegend() {
  const { locale, t } = useI18n();
  const units = useRadarStore((state) => state.units);

  return (
    <section aria-label={t("altitudeColors")}>
      <p className="sp-legend-rail-title">{t("altitudeColors")}</p>
      <ul className="sp-legend-rail-list">
        {ITEMS.map((item) => {
          const fullLabel = altitudeBandLabel(item, units, locale);
          const shortLabel = altitudeBandShortLabel(item, units, locale);
          return (
            <li key={item} className="sp-legend-rail-item">
              <span className="sp-legend-swatch" style={{ backgroundColor: BAND_COLORS[item] }} />
              {item === "ground" ? (
                <span title={fullLabel}>{shortLabel}</span>
              ) : (
                <span title={fullLabel}>
                  <UnitValue>{shortLabel}</UnitValue>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
