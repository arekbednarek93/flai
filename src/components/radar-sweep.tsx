"use client";

import { useEffect, useState } from "react";
import {
  RADAR_INTRO_FADE_AT_MS,
  RADAR_INTRO_MS,
  type RadarIntroPhase,
} from "@/lib/radar-intro";
import { useRadarStore } from "@/store/radar-store";

export function RadarSweep() {
  const paused = useRadarStore((state) => state.paused);
  const [phase, setPhase] = useState<RadarIntroPhase>("active");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), RADAR_INTRO_FADE_AT_MS);
    const doneTimer = window.setTimeout(() => setPhase("done"), RADAR_INTRO_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className="sp-radar-sweep"
      data-paused={paused ? "true" : "false"}
      data-phase={phase}
      aria-hidden="true"
    />
  );
}
