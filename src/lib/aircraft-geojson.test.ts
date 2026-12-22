import { describe, expect, it } from "vitest";
import { interpolateAircraft, toAircraftCollection, toEmergencyCollection } from "./aircraft-geojson";
import type { Aircraft } from "../types/flight";

const aircraft: Aircraft = {
  hex: "48af01",
  callsign: "LOT7NA",
  registration: "SP-LVB",
  typeCode: "B38M",
  description: null,
  operator: "LOT",
  lat: 52.1,
  lon: 21,
  altBaroFt: 22000,
  altGeomFt: 22100,
  onGround: false,
  groundSpeedKt: 360,
  trackDeg: 90,
  navHeadingDeg: 90,
  verticalRateFpm: 0,
  squawk: "1000",
  category: "A3",
  seenSec: 0,
  seenPosSec: 0,
  military: false,
  cargo: false,
  icon: "jet",
  emergency: false,
};

describe("aircraft geojson", () => {
  it("marks the selected aircraft and keeps emergency markers separate", () => {
    const rendered = interpolateAircraft(
      [aircraft, { ...aircraft, hex: "ae266c", emergency: true, callsign: null }],
      Date.now(),
      Date.now(),
      false,
    );
    const collection = toAircraftCollection(rendered, "48af01");
    expect(collection.features[0]?.properties).toMatchObject({
      hex: "48af01",
      selected: 1,
      icon: "jet-cruise",
    });
    expect(collection.features[1]?.properties).toMatchObject({
      callsign: "AE266C",
      selected: 0,
      emergency: 1,
    });
    expect(toEmergencyCollection(rendered).features.map((feature) => feature.properties?.hex)).toEqual([
      "ae266c",
    ]);
  });

  it("does not move aircraft when motion is disabled", () => {
    const [rendered] = interpolateAircraft([aircraft], Date.now() - 5000, Date.now(), false);
    expect(rendered?.renderLat).toBe(52.1);
    expect(rendered?.renderLon).toBe(21);
  });
});
