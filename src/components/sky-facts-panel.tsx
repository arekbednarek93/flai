"use client";

import { useEffect, useState } from "react";
import { SkyFactFlight } from "@/components/sky-fact-flight";
import { usePolandSky } from "@/hooks/use-poland-sky";
import { useI18n } from "@/hooks/use-i18n";
import { formatAltitude, formatInteger, formatSpeed, formatVerticalRate } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft } from "@/types/flight";

interface SkyFactsPanelProps {
  onOpenFlight: (aircraft: Aircraft) => void;
}

export function SkyFactsPanel({ onOpenFlight }: SkyFactsPanelProps) {
  const { locale, t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const paused = useRadarStore((state) => state.paused);
  const enabled = useRadarStore((state) => state.skyFactsEnabled);
  const setSkyFactsEnabled = useRadarStore((state) => state.setSkyFactsEnabled);
  const [hidden, setHidden] = useState(false);
  const factsQuery = usePolandSky(enabled && !hidden, paused);
  const facts = factsQuery.data;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const collapseOnPhone = () => {
      if (media.matches) {
        setHidden(true);
      }
    };
    collapseOnPhone();
    media.addEventListener("change", collapseOnPhone);
    return () => media.removeEventListener("change", collapseOnPhone);
  }, []);

  if (!enabled) {
    return null;
  }

  if (hidden) {
    return (
      <button type="button" className="sp-panel sp-chip sp-sky-facts self-end" onClick={() => setHidden(false)}>
        {t("skyFacts")}
      </button>
    );
  }

  return (
    <aside className="sp-panel sp-sky-facts sp-sky-facts-panel sp-scroll max-h-[min(42dvh,22rem)] overflow-y-auto rounded-2xl p-3 text-slate-100" aria-label={t("skyFacts")}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="sp-kicker">{t("skyFacts")}</p>
        <div className="flex gap-1">
          <button type="button" className="sp-chip" onClick={() => setHidden(true)}>
            {t("hideSkyFacts")}
          </button>
          <button type="button" className="sp-chip" onClick={() => setSkyFactsEnabled(false)}>
            {t("disableSkyFacts")}
          </button>
        </div>
      </div>
      {!facts && factsQuery.isError ? (
        <p className="text-xs text-rose-200">{t("skyFactsUnavailable")}</p>
      ) : null}
      {!facts && !factsQuery.isError ? (
        <p className="text-xs text-slate-400">{t("skyFactsLoading")}</p>
      ) : null}
      {facts ? (
        <dl className="grid grid-cols-2 gap-1.5 text-xs">
          <div className="sp-metric">
            <dt>{t("worldSky")}</dt>
            <dd>{facts.worldAirborne == null ? "—" : formatInteger(facts.worldAirborne, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("euSky")}</dt>
            <dd>{facts.euAirborne == null ? "—" : formatInteger(facts.euAirborne, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("worldTracked")}</dt>
            <dd>{facts.worldTracked == null ? "—" : formatInteger(facts.worldTracked, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("euTracked")}</dt>
            <dd>{facts.euTracked == null ? "—" : formatInteger(facts.euTracked, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("polandSky")}</dt>
            <dd>{formatInteger(facts.airborne, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("polandGround")}</dt>
            <dd>{formatInteger(facts.onGround, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("militaryNow")}</dt>
            <dd>{formatInteger(facts.military, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("helicoptersNow")}</dt>
            <dd>{formatInteger(facts.helicopters, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("cargoNow")}</dt>
            <dd>{formatInteger(facts.cargo, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("emergencyNow")}</dt>
            <dd>{formatInteger(facts.emergency, locale)}</dd>
          </div>
          <SkyFactFlight
            label={t("highestNow")}
            aircraft={facts.highest}
            value={formatAltitude(facts.highest?.altBaroFt ?? null, units, locale)}
            openLabel={t("openFactFlight")}
            onOpenFlight={onOpenFlight}
          />
          <SkyFactFlight
            label={t("fastestNow")}
            aircraft={facts.fastest}
            value={formatSpeed(facts.fastest?.groundSpeedKt ?? null, units, locale)}
            openLabel={t("openFactFlight")}
            onOpenFlight={onOpenFlight}
          />
          <SkyFactFlight
            label={t("lowestNow")}
            aircraft={facts.lowest}
            value={formatAltitude(facts.lowest?.altBaroFt ?? null, units, locale)}
            openLabel={t("openFactFlight")}
            onOpenFlight={onOpenFlight}
          />
          <SkyFactFlight
            label={t("climbingNow")}
            aircraft={facts.climbing}
            value={formatVerticalRate(facts.climbing?.verticalRateFpm ?? null, units, locale)}
            openLabel={t("openFactFlight")}
            onOpenFlight={onOpenFlight}
          />
          <div className="col-span-2">
            <SkyFactFlight
              label={t("descendingNow")}
              aircraft={facts.descending}
              value={formatVerticalRate(facts.descending?.verticalRateFpm ?? null, units, locale)}
              openLabel={t("openFactFlight")}
              onOpenFlight={onOpenFlight}
            />
          </div>
        </dl>
      ) : null}
    </aside>
  );
}
