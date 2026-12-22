export const RADAR_INTRO_MS = 4400;
export const RADAR_INTRO_FADE_MS = 1200;
export const RADAR_INTRO_FADE_AT_MS = RADAR_INTRO_MS - RADAR_INTRO_FADE_MS;
export const RADAR_INTRO_CALIBRATE_AT_MS = 1100;
export const RADAR_INTRO_SYNC_AT_MS = 2200;

export const RADAR_INTRO_REDUCED_MS = 1400;
export const RADAR_INTRO_REDUCED_FADE_MS = 400;
export const RADAR_INTRO_REDUCED_FADE_AT_MS =
  RADAR_INTRO_REDUCED_MS - RADAR_INTRO_REDUCED_FADE_MS;

export type RadarIntroPhase = "active" | "fading" | "done";
export type RadarIntroStage = "boot" | "calibrate" | "sync";

export interface RadarIntroTiming {
  fadeAtMs: number;
  fadeMs: number;
  doneAtMs: number;
}

export function radarIntroTiming(reduceMotion: boolean): RadarIntroTiming {
  if (reduceMotion) {
    return {
      fadeAtMs: RADAR_INTRO_REDUCED_FADE_AT_MS,
      fadeMs: RADAR_INTRO_REDUCED_FADE_MS,
      doneAtMs: RADAR_INTRO_REDUCED_MS,
    };
  }

  return {
    fadeAtMs: RADAR_INTRO_FADE_AT_MS,
    fadeMs: RADAR_INTRO_FADE_MS,
    doneAtMs: RADAR_INTRO_MS,
  };
}

export function radarIntroPhase(
  elapsedMs: number,
  reduceMotion = false,
): RadarIntroPhase {
  const timing = radarIntroTiming(reduceMotion);
  if (elapsedMs >= timing.doneAtMs) {
    return "done";
  }
  if (elapsedMs >= timing.fadeAtMs) {
    return "fading";
  }
  return "active";
}

export function radarIntroStage(elapsedMs: number): RadarIntroStage {
  if (elapsedMs >= RADAR_INTRO_SYNC_AT_MS) {
    return "sync";
  }
  if (elapsedMs >= RADAR_INTRO_CALIBRATE_AT_MS) {
    return "calibrate";
  }
  return "boot";
}
