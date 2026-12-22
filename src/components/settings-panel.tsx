"use client";

import { RefreshCw } from "lucide-react";
import { AirportLayerControls } from "@/components/airport-layer-controls";
import { LanguageSwitch } from "@/components/language-switch";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";

interface SettingsPanelProps {
  onRefresh: () => void;
  refreshing: boolean;
}

export function SettingsPanel({ onRefresh, refreshing }: SettingsPanelProps) {
  const { t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const setUnits = useRadarStore((state) => state.setUnits);
  const atcBoundaries = useRadarStore((state) => state.atcBoundaries);
  const setAtcBoundaries = useRadarStore((state) => state.setAtcBoundaries);
  const skyFactsEnabled = useRadarStore((state) => state.skyFactsEnabled);
  const setSkyFactsEnabled = useRadarStore((state) => state.setSkyFactsEnabled);

  return (
    <div className="sp-settings-rail-panel sp-scroll max-h-[min(62dvh,28rem)] overflow-y-auto text-slate-100">
      <p className="sp-legend-rail-title">{t("settings")}</p>

      <section className="rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-3">
        <p className="text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("language")}</p>
        <div className="mt-3">
          <LanguageSwitch />
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-3">
        <p className="text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("mapSettings")}</p>
        <button
          type="button"
          className="sp-chip mt-3"
          aria-pressed={atcBoundaries}
          onClick={() => setAtcBoundaries(!atcBoundaries)}
        >
          {t("atcBoundaries")}
        </button>
        <p className="mt-2 text-[11px] leading-5 text-slate-500">{t("atcBoundariesHint")}</p>
        <AirportLayerControls />
      </section>

      <section className="mt-3 rounded-2xl border border-cyan-300/10 bg-slate-950/40 px-3 py-3">
        <p className="text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("appSettings")}</p>
        <button
          type="button"
          className="sp-btn mt-3 w-full"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw aria-hidden="true" size={14} className={refreshing ? "animate-spin" : ""} />
          {t("refreshFlights")}
        </button>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t("units")}>
          <button
            type="button"
            className="sp-chip"
            aria-pressed={units === "aviation"}
            onClick={() => setUnits("aviation")}
          >
            {t("unitsAviation")}
          </button>
          <button
            type="button"
            className="sp-chip"
            aria-pressed={units === "metric"}
            onClick={() => setUnits("metric")}
          >
            {t("unitsMetric")}
          </button>
        </div>
        <button
          type="button"
          className="sp-chip mt-3"
          aria-pressed={skyFactsEnabled}
          onClick={() => setSkyFactsEnabled(!skyFactsEnabled)}
        >
          {skyFactsEnabled ? t("skyFacts") : t("enableSkyFacts")}
        </button>
      </section>
    </div>
  );
}
