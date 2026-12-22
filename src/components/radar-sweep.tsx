"use client";

import { useEffect, useRef, useState } from "react";
import { RadarIntroScope } from "@/components/radar-intro-scope";
import { useI18n } from "@/hooks/use-i18n";
import {
  RADAR_INTRO_CALIBRATE_AT_MS,
  RADAR_INTRO_SYNC_AT_MS,
  radarIntroTiming,
  type RadarIntroPhase,
  type RadarIntroStage,
} from "@/lib/radar-intro";

interface RadarSweepProps {
  onDone: () => void;
}

const STAGE_KEYS = {
  boot: "introBoot",
  calibrate: "introCalibrate",
  sync: "introSync",
} as const;

export function RadarSweep({ onDone }: RadarSweepProps) {
  const { t } = useI18n();
  const skipRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<RadarIntroPhase>("active");
  const [stage, setStage] = useState<RadarIntroStage>("boot");

  useEffect(() => {
    skipRef.current?.focus();
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timing = radarIntroTiming(reduceMotion);
    let finished = false;
    const timers: number[] = [];

    function finishIntro() {
      if (finished) {
        return;
      }
      finished = true;
      setPhase("done");
      onDone();
    }

    function dismissIntro() {
      if (finished) {
        return;
      }
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      setPhase("fading");
      timers.push(window.setTimeout(finishIntro, timing.fadeMs));
    }

    dismissRef.current = dismissIntro;

    if (!reduceMotion) {
      timers.push(
        window.setTimeout(() => setStage("calibrate"), RADAR_INTRO_CALIBRATE_AT_MS),
        window.setTimeout(() => setStage("sync"), RADAR_INTRO_SYNC_AT_MS),
      );
    }

    timers.push(
      window.setTimeout(() => setPhase("fading"), timing.fadeAtMs),
      window.setTimeout(finishIntro, timing.doneAtMs),
    );

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        dismissIntro();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      dismissRef.current = () => {};
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onDone]);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className="sp-intro"
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label={t("introLabel")}
      onClick={() => dismissRef.current()}
    >
      <div className="sp-intro-grid" />
      <div className="sp-intro-vignette" />
      <div className="sp-intro-stage">
        <p className="sp-kicker sp-intro-kicker">{t("liveRadar")}</p>
        <RadarIntroScope />
        <p className="sp-brand-name sp-intro-name">FLAI</p>
        <p className="sp-intro-status">{t(STAGE_KEYS[stage])}</p>
        <p className="sp-intro-meta">ADS-B · 1090 MHz</p>
        <div className="sp-intro-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <button
        ref={skipRef}
        type="button"
        className="sp-btn sp-intro-skip"
        onClick={(event) => {
          event.stopPropagation();
          dismissRef.current();
        }}
      >
        {t("skipIntro")}
      </button>
    </div>
  );
}
