"use client";

import { Pause, Play } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { aircraftCountLabel } from "@/lib/i18n";
import { formatTime, unitSystemLabel } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";
import type { DataSourceId } from "@/types/flight";

interface StatusFooterProps {
  count: number;
  source: DataSourceId | null;
  updatedAt: number | null;
  error: boolean;
}

export function StatusFooter({ count, source, updatedAt, error }: StatusFooterProps) {
  const { locale, t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const paused = useRadarStore((state) => state.paused);
  const setUnits = useRadarStore((state) => state.setUnits);
  const setPaused = useRadarStore((state) => state.setPaused);

  return (
    <footer className="absolute inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-cyan-300/15 bg-slate-950/90 px-3 py-2 pb-[max(0.55rem,var(--sp-safe-bottom))] text-xs text-slate-200 backdrop-blur-xl">
      <div className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-2">
        <p className="truncate rounded-full border border-cyan-300/10 bg-white/5 px-2.5 py-1">
          {aircraftCountLabel(count, locale)}
        </p>
        <p
          className="sp-live mt-1 truncate text-[11px] text-slate-300 sm:mt-0 sm:ml-2 sm:inline-flex"
          aria-live="polite"
          data-paused={paused ? "true" : "false"}
          data-error={error ? "true" : "false"}
        >
          {error
            ? t("feedUnavailable")
            : `${source ?? "adsb.lol"} · ${paused ? t("paused") : t("live")}`}
          {updatedAt ? (
            <span className="hidden md:inline">{` · ${formatTime(updatedAt, locale)}`}</span>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="sp-icon-btn"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play aria-hidden="true" size={14} /> : <Pause aria-hidden="true" size={14} />}
          <span className="sr-only">{paused ? t("resumeLive") : t("pauseLive")}</span>
        </button>
        <button
          type="button"
          className="sp-btn"
          aria-label={t("switchUnits")}
          onClick={() => setUnits(units === "aviation" ? "metric" : "aviation")}
        >
          {unitSystemLabel(units, locale)}
        </button>
      </div>
    </footer>
  );
}
