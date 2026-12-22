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
    <aside className="sp-legend" aria-label={t("altitudeColors")}>
      <div className="sp-legend-scale" aria-hidden="true" />
      <ul className="sp-legend-list">
        {ITEMS.map((item) => {
          const fullLabel = altitudeBandLabel(item, units, locale);
          const shortLabel = altitudeBandShortLabel(item, units, locale);
          return (
            <li key={item} className="sp-legend-item">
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
    </aside>
  );
}
