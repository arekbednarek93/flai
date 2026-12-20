"use client";

import { UnitValue } from "@/components/unit-value";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { BAND_COLORS } from "@/lib/aircraft-icons";
import { altitudeBandLabel } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";

const ITEMS = ["ground", "low", "cruise", "high"] as const;

export function AltitudeLegend() {
  const { locale, t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const panelOpen = usePanelPresence();

  return (
    <aside
      className={`sp-panel sp-legend absolute bottom-[calc(4.8rem+var(--sp-safe-bottom))] left-[max(0.5rem,var(--sp-safe-left))] right-[max(0.5rem,var(--sp-safe-right))] z-10 rounded-2xl px-3 py-2 text-[11px] text-slate-300 lg:right-auto lg:left-40 lg:bottom-16 ${
        panelOpen ? "max-lg:pointer-events-none max-lg:translate-y-2 max-lg:opacity-0 lg:right-[400px]" : "max-lg:opacity-100"
      }`}
      aria-label={t("altitudeColors")}
    >
      <p className="sp-kicker mb-2 hidden lg:block">{t("altitude")}</p>
      <ul className="sp-scroll flex gap-3 overflow-x-auto lg:flex-wrap lg:overflow-visible">
        {ITEMS.map((item) => (
          <li key={item} className="flex shrink-0 items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full ring-2 ring-white/10"
              style={{ backgroundColor: BAND_COLORS[item] }}
            />
            {item === "ground" ? (
              altitudeBandLabel(item, units, locale)
            ) : (
              <UnitValue>{altitudeBandLabel(item, units, locale)}</UnitValue>
            )}
          </li>
        ))}
        <li className="flex shrink-0 items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 ring-2 ring-white/10" />
          {t("airportCivilian")}
        </li>
        <li className="flex shrink-0 items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-white/10" />
          {t("airportMilitary")}
        </li>
      </ul>
    </aside>
  );
}
