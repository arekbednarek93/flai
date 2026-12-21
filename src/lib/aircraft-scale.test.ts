import { describe, expect, it } from "vitest";
import { aircraftHaloScale, aircraftIconSize, aircraftIconSizeExpression } from "./aircraft-scale";

describe("aircraft scale", () => {
  it("keeps icons smaller when zoomed out and larger when zoomed in", () => {
    expect(aircraftIconSize(5, false)).toBeLessThan(aircraftIconSize(7, false));
    expect(aircraftIconSize(7, false)).toBeLessThan(aircraftIconSize(11.5, false));
    expect(aircraftIconSize(7, true)).toBeGreaterThan(aircraftIconSize(7, false));
  });

  it("builds a zoom interpolation for the map layer", () => {
    expect(aircraftIconSizeExpression()[0]).toBe("interpolate");
    expect(aircraftHaloScale(5)).toBeLessThan(aircraftHaloScale(9));
  });
});
