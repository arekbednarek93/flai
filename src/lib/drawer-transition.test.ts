import { describe, expect, it } from "vitest";
import { drawerTransitionMs } from "./drawer-transition";

describe("drawerTransitionMs", () => {
  it("uses a shorter fade when the user prefers reduced motion", () => {
    expect(drawerTransitionMs(true)).toBeLessThan(drawerTransitionMs(false));
    expect(drawerTransitionMs(true)).toBeGreaterThan(0);
  });
});
