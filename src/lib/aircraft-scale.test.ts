import { describe, expect, it } from "vitest";
import { aircraftHaloScale, aircraftIconSize, aircraftIconSizeExpression } from "./aircraft-scale";

describe("aircraft scale", () => {
  it("keeps icons smaller when zoomed out and larger when zoomed in", () => {
    expect(aircraftIconSize(5, false)).toBeLessThan(aircraftIconSize(7, false));
    expect(aircraftIconSize(7, false)).toBeLessThan(aircraftIconSize(11.5, false));
    expect(aircraftIconSize(7, true)).toBeGreaterThan(aircraftIconSize(7, false));
  });

  it("builds a zoom interpolation that keeps selected icons larger", () => {
    const expression = aircraftIconSizeExpression();
    expect(expression.slice(0, 3)).toEqual(["interpolate", ["linear"], ["zoom"]]);
    expect(expression).toContainEqual([
      "case",
      ["==", ["get", "selected"], 1],
      0.48,
      0.38,
    ]);
    expect(aircraftHaloScale(5)).toBeLessThan(aircraftHaloScale(9));
    expect(aircraftIconSize(4, false)).toBe(aircraftIconSize(5, false));
    expect(aircraftIconSize(12, true)).toBe(aircraftIconSize(11.5, true));
  });
});
