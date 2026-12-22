import { describe, expect, it } from "vitest";
import { isSameSelectedAircraft, mergeSelectedAircraft, preserveFleetIdentity, stabilizeFleet } from "./selected-aircraft";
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

  it("keeps a cargo flag when a sparse fallback update arrives", () => {
    const cargoPlane = { ...rich, callsign: "UPS214", cargo: true };
    const sparse: Aircraft = {
      ...cargoPlane,
      registration: null,
      typeCode: null,
      description: null,
      operator: "Poland",
      cargo: false,
      icon: "unknown",
    };

    expect(mergeSelectedAircraft(cargoPlane, sparse)?.cargo).toBe(true);
  });

  it("keeps a known aircraft shape when a sparse fleet update arrives", () => {
    const sparse = { ...rich, typeCode: null, registration: null, icon: "unknown" as const, lat: 51.8 };
    const [kept] = preserveFleetIdentity([rich], [sparse]);
    expect(kept?.icon).toBe("jet");
    expect(kept?.typeCode).toBe("B38M");
    expect(kept?.lat).toBe(51.8);
  });

  it("keeps the previous fleet when a wide refresh collapses to a partial snapshot", () => {
    const previous = Array.from({ length: 20 }, (_, index) => ({
      ...rich,
      hex: `aa${index.toString().padStart(4, "0")}`,
    }));
    const next = previous.slice(0, 4).map((item) => ({ ...item, lat: item.lat + 0.2 }));
    const kept = stabilizeFleet(previous, next, true);
    expect(kept).toHaveLength(20);
    expect(kept[0]?.lat).toBeCloseTo(52.3);
  });

  it("keeps aircraft from a map region that a partial refresh dropped", () => {
    const previous = [
      ...Array.from({ length: 10 }, (_, index) => ({ ...rich, hex: `n${index}`, lat: 53.2, lon: 21 })),
      ...Array.from({ length: 10 }, (_, index) => ({ ...rich, hex: `s${index}`, lat: 49.2, lon: 21 })),
    ];
    const next = previous.filter((item) => item.lat < 50);
    const kept = stabilizeFleet(previous, next, true, { lat: 52.23, lon: 21.01, radiusNm: 500 });
    expect(kept.some((item) => item.lat > 53)).toBe(true);
    expect(kept).toHaveLength(20);
  });

  it("detects telemetry changes even when position stays the same", () => {
    const next = { ...rich, groundSpeedKt: 120, squawk: "7700", emergency: true };
    expect(isSameSelectedAircraft(rich, next)).toBe(false);
  });
});
