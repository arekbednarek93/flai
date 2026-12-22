import { beforeEach, describe, expect, it } from "vitest";
import {
  applyAircraftIdentity,
  clearAircraftIdentityForTests,
  rememberAircraftIdentity,
} from "./aircraft-identity";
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
  cargo: false,
  icon: "jet",
  emergency: false,
};

describe("aircraft identity", () => {
  beforeEach(() => {
    clearAircraftIdentityForTests();
  });

  it("restores a known aircraft shape after a sparse fallback update", () => {
    rememberAircraftIdentity([rich]);
    const sparse: Aircraft = {
      ...rich,
      registration: null,
      typeCode: null,
      description: null,
      category: null,
      icon: "unknown",
      lat: 51.7,
    };

    const [restored] = applyAircraftIdentity([sparse]);
    expect(restored?.icon).toBe("jet");
    expect(restored?.typeCode).toBe("B38M");
    expect(restored?.lat).toBe(51.7);
  });
});
