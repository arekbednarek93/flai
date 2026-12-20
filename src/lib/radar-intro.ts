export const RADAR_INTRO_MS = 5000;
export const RADAR_INTRO_FADE_MS = 1400;
export const RADAR_INTRO_FADE_AT_MS = RADAR_INTRO_MS - RADAR_INTRO_FADE_MS;

export type RadarIntroPhase = "active" | "fading" | "done";

export function radarIntroPhase(elapsedMs: number): RadarIntroPhase {
  if (elapsedMs >= RADAR_INTRO_MS) {
    return "done";
  }
  if (elapsedMs >= RADAR_INTRO_FADE_AT_MS) {
    return "fading";
  }
  return "active";
}
