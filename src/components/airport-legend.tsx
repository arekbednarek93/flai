"use client";

import { useI18n } from "@/hooks/use-i18n";
import { airportToggles } from "@/lib/airports";
import { useRadarStore } from "@/store/radar-store";

export function AirportLegend() {
  const { t } = useI18n();
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const toggles = airportToggles(airportFilter);

  if (!toggles.civilian && !toggles.military) {
    return null;
  }

  return (
    <section aria-label={t("airports")}>
      <p className="sp-legend-rail-title">{t("airports")}</p>
      <ul className="sp-legend-rail-list">
        {toggles.civilian ? (
          <li className="sp-legend-rail-item">
            <span className="sp-airport-swatch sp-airport-swatch-civilian" />
            <span>{t("airportCivilian")}</span>
          </li>
        ) : null}
        {toggles.military ? (
          <li className="sp-legend-rail-item">
            <span className="sp-airport-swatch sp-airport-swatch-military" />
            <span>{t("airportMilitary")}</span>
          </li>
        ) : null}
        <li className="sp-legend-rail-item">
          <span className="sp-airport-swatch sp-airport-swatch-small" />
          <span>{t("airportSizeSmall")}</span>
        </li>
      </ul>
    </section>
  );
}
