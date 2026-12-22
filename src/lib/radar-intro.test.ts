import { describe, expect, it } from "vitest";
import {
  RADAR_INTRO_CALIBRATE_AT_MS,
  RADAR_INTRO_FADE_AT_MS,
  RADAR_INTRO_MS,
  RADAR_INTRO_REDUCED_FADE_AT_MS,
  RADAR_INTRO_REDUCED_MS,
  RADAR_INTRO_SYNC_AT_MS,
  radarIntroPhase,
  radarIntroStage,
  radarIntroTiming,
} from "./radar-intro";

describe("radarIntroPhase", () => {
  it("keeps the intro visible at the start", () => {
    expect(radarIntroPhase(0)).toBe("active");
    expect(radarIntroPhase(RADAR_INTRO_FADE_AT_MS - 1)).toBe("active");
  });

  it("starts fading before the intro ends", () => {
    expect(radarIntroPhase(RADAR_INTRO_FADE_AT_MS)).toBe("fading");
    expect(radarIntroPhase(RADAR_INTRO_MS - 1)).toBe("fading");
  });

  it("hides the intro after it completes", () => {
    expect(radarIntroPhase(RADAR_INTRO_MS)).toBe("done");
    expect(radarIntroPhase(RADAR_INTRO_MS + 2500)).toBe("done");
  });

  it("shortens the intro when reduced motion is preferred", () => {
    expect(radarIntroPhase(0, true)).toBe("active");
    expect(radarIntroPhase(RADAR_INTRO_REDUCED_FADE_AT_MS, true)).toBe("fading");
    expect(radarIntroPhase(RADAR_INTRO_REDUCED_MS, true)).toBe("done");
    expect(radarIntroTiming(true).doneAtMs).toBeLessThan(radarIntroTiming(false).doneAtMs);
  });
});

describe("radarIntroStage", () => {
  it("advances from boot through calibration to traffic sync", () => {
    expect(radarIntroStage(0)).toBe("boot");
    expect(radarIntroStage(RADAR_INTRO_CALIBRATE_AT_MS - 1)).toBe("boot");
    expect(radarIntroStage(RADAR_INTRO_CALIBRATE_AT_MS)).toBe("calibrate");
    expect(radarIntroStage(RADAR_INTRO_SYNC_AT_MS - 1)).toBe("calibrate");
    expect(radarIntroStage(RADAR_INTRO_SYNC_AT_MS)).toBe("sync");
  });
});
