import { describe, expect, it } from "vitest";
import { isSameSelectedAircraft, mergeSelectedAircraft } from "./selected-aircraft";
import type { Aircraft } from "../types/flight";

const rich: Aircraft = {
  hex: "48af01",
  callsign: "LOT7NA",
  registration: "SP-LVB",
  typeCode: "B38M",
  description: "BOEING 737 MAX 8",
  operator: "LOT",
  lat: 52.1,
  lon: 21,
  altBaroFt: 32000,
  altGeomFt: 31850,
  onGround: false,
  groundSpeedKt: 337,
  trackDeg: 259,
  navHeadingDeg: 250,
  verticalRateFpm: -128,
  squawk: "1000",
  category: "A3",
  seenSec: 0.2,
  seenPosSec: 0.2,
  military: false,
  icon: "jet",
  emergency: false,
};

describe("mergeSelectedAircraft", () => {
  it("keeps identity fields when a sparse fallback update arrives", () => {
    const sparse: Aircraft = {
      ...rich,
      registration: null,
      typeCode: null,
      description: null,
      operator: "Poland",
      icon: "unknown",
      lat: 51.5,
    };

    const merged = mergeSelectedAircraft(rich, sparse);
    expect(merged?.registration).toBe("SP-LVB");
    expect(merged?.typeCode).toBe("B38M");
    expect(merged?.operator).toBe("LOT");
    expect(merged?.lat).toBe(51.5);
  });

  it("detects telemetry changes even when position stays the same", () => {
    const next = { ...rich, groundSpeedKt: 120, squawk: "7700", emergency: true };
    expect(isSameSelectedAircraft(rich, next)).toBe(false);
  });
});
