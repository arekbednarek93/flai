import { describe, expect, it } from "vitest";
import {
  RADAR_INTRO_FADE_AT_MS,
  RADAR_INTRO_MS,
  radarIntroPhase,
} from "./radar-intro";

describe("radarIntroPhase", () => {
  it("keeps the sweep visible at the start of the intro", () => {
    expect(radarIntroPhase(0)).toBe("active");
    expect(radarIntroPhase(RADAR_INTRO_FADE_AT_MS - 1)).toBe("active");
  });

  it("starts fading before the five-second intro ends", () => {
    expect(radarIntroPhase(RADAR_INTRO_FADE_AT_MS)).toBe("fading");
    expect(radarIntroPhase(RADAR_INTRO_MS - 1)).toBe("fading");
  });

  it("hides the sweep after five seconds", () => {
    expect(radarIntroPhase(RADAR_INTRO_MS)).toBe("done");
    expect(radarIntroPhase(RADAR_INTRO_MS + 2500)).toBe("done");
  });
});
