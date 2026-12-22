"use client";

import { useI18n } from "@/hooks/use-i18n";
import { AIRCRAFT_ICON_PATHS, ICON_KINDS } from "@/lib/aircraft-icons";
import type { MessageKey } from "@/lib/i18n";
import type { AircraftIconKind } from "@/types/flight";

const KIND_LABELS: Record<AircraftIconKind, MessageKey> = {
  jet: "iconJet",
  heavy: "iconHeavy",
  turboprop: "iconTurboprop",
  helicopter: "iconHelicopter",
  military: "iconMilitary",
  unknown: "iconUnknown",
};

export function AircraftTypeLegend() {
  const { t } = useI18n();

  return (
    <section aria-label={t("aircraftKinds")}>
      <p className="sp-legend-rail-title">{t("aircraftKinds")}</p>
      <ul className="sp-legend-rail-list">
        {ICON_KINDS.map((kind) => (
          <li key={kind} className="sp-legend-rail-item">
            <svg viewBox="0 0 64 64" aria-hidden="true" className="sp-legend-rail-icon">
              <path d={AIRCRAFT_ICON_PATHS[kind]} fill="#67e8f9" stroke="#020617" strokeWidth="1.6" />
            </svg>
            <span>{t(KIND_LABELS[kind])}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
