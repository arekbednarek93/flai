import { describe, expect, it } from "vitest";
import {
  DRAWER_TRANSITION_MS,
  DRAWER_TRANSITION_REDUCED_MS,
  drawerTransitionMs,
} from "./drawer-transition";

describe("drawerTransitionMs", () => {
  it("uses a shorter fade when the user prefers reduced motion", () => {
    expect(drawerTransitionMs(false)).toBe(DRAWER_TRANSITION_MS);
    expect(drawerTransitionMs(true)).toBe(DRAWER_TRANSITION_REDUCED_MS);
    expect(DRAWER_TRANSITION_REDUCED_MS).toBeLessThan(DRAWER_TRANSITION_MS);
  });
});
