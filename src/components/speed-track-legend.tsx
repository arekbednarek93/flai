"use client";

import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { SPEED_COLOR_STOPS } from "@/lib/track-speed";
import { formatSpeed } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";

export function SpeedTrackLegend() {
  const { locale, t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const selectedHex = useRadarStore((state) => state.selectedHex);

  if (!selectedHex) {
    return null;
  }

  const slow = SPEED_COLOR_STOPS[0]!.kt;
  const fast = SPEED_COLOR_STOPS[SPEED_COLOR_STOPS.length - 1]!.kt;

  return (
    <aside className="sp-legend sp-speed-legend" aria-label={t("speedOnTrack")}>
      <p className="sp-speed-legend-title">{t("speedOnTrack")}</p>
      <div className="sp-legend-scale sp-speed-legend-scale" aria-hidden="true" />
      <div className="sp-speed-legend-ends">
        <span>
          {t("speedSlower")} · <UnitValue>{formatSpeed(slow, units, locale)}</UnitValue>
        </span>
        <span>
          {t("speedFaster")} · <UnitValue>{formatSpeed(fast, units, locale)}</UnitValue>
        </span>
      </div>
    </aside>
  );
}
