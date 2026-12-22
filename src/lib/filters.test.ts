import { describe, expect, it } from "vitest";
import { activeFilterCount, filterAircraft, searchAircraft } from "./filters";
import type { Aircraft, FlightFilters } from "../types/flight";

const sample: Aircraft[] = [
  {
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
    groundSpeedKt: 320,
    trackDeg: 250,
    navHeadingDeg: 248,
    verticalRateFpm: 0,
    squawk: "1000",
    category: "A3",
    seenSec: 0.2,
    seenPosSec: 0.2,
    military: false,
    cargo: false,
    icon: "jet",
    emergency: false,
  },
  {
    hex: "ae266c",
    callsign: "C6518",
    registration: "6518",
    typeCode: "AS65",
    description: null,
    operator: null,
    lat: 52.2,
    lon: 21.1,
    altBaroFt: 0,
    altGeomFt: null,
    onGround: true,
    groundSpeedKt: 0,
    trackDeg: 10,
    navHeadingDeg: null,
    verticalRateFpm: 0,
    squawk: "7700",
    category: "A7",
    seenSec: 1,
    seenPosSec: 1,
    military: true,
    cargo: false,
    icon: "helicopter",
    emergency: true,
  },
  {
    hex: "3c675a",
    callsign: "UPS214",
    registration: "N570UP",
    typeCode: "B744",
    description: "BOEING 747-400",
    operator: "United Parcel Service",
    lat: 52.3,
    lon: 20.8,
    altBaroFt: 28000,
    altGeomFt: 28100,
    onGround: false,
    groundSpeedKt: 430,
    trackDeg: 270,
    navHeadingDeg: 268,
    verticalRateFpm: 0,
    squawk: "2000",
    category: "A5",
    seenSec: 0.4,
    seenPosSec: 0.4,
    military: false,
    cargo: true,
    icon: "heavy",
    emergency: false,
  },
];

const defaults: FlightFilters = {
  query: "",
  kind: "all",
  showAirborne: true,
  showGround: false,
  showEmergency: false,
  minAltFt: 0,
  maxAltFt: 50000,
};

describe("filters", () => {
  it("searches by callsign, registration, hex, and type", () => {
    expect(searchAircraft(sample, "lot")[0]?.hex).toBe("48af01");
    expect(searchAircraft(sample, "sp-lvb")[0]?.hex).toBe("48af01");
    expect(searchAircraft(sample, "ae266c")[0]?.hex).toBe("ae266c");
    expect(searchAircraft(sample, "b38m")[0]?.hex).toBe("48af01");
  });

  it("hides ground and emergency traffic by default", () => {
    expect(filterAircraft(sample, defaults).map((item) => item.hex)).toEqual(["48af01", "3c675a"]);
  });

  it("filters military, helicopters, cargo, ground, and emergencies as independent layers", () => {
    const military = filterAircraft(sample, {
      ...defaults,
      kind: "military",
      showGround: true,
      showEmergency: true,
    });
    const helicopters = filterAircraft(sample, {
      ...defaults,
      kind: "helicopter",
      showGround: true,
      showEmergency: true,
    });
    const cargo = filterAircraft(sample, {
      ...defaults,
      kind: "cargo",
    });
    const emergency = filterAircraft(sample, {
      ...defaults,
      showAirborne: false,
      showEmergency: true,
    });
    const ground = filterAircraft(sample, {
      ...defaults,
      showAirborne: false,
      showGround: true,
      showEmergency: true,
    });

    expect(military.map((item) => item.hex)).toEqual(["ae266c"]);
    expect(helicopters.map((item) => item.hex)).toEqual(["ae266c"]);
    expect(cargo.map((item) => item.hex)).toEqual(["3c675a"]);
    expect(emergency.map((item) => item.hex)).toEqual(["ae266c"]);
    expect(ground.map((item) => item.hex)).toEqual(["ae266c"]);
  });

  it("hides airborne traffic outside the altitude window and keeps ground traffic at 0 ft", () => {
    const highOnly = filterAircraft(sample, {
      ...defaults,
      minAltFt: 30000,
      maxAltFt: 40000,
    });
    const withGround = filterAircraft(sample, {
      ...defaults,
      showGround: true,
      showEmergency: true,
      minAltFt: 0,
      maxAltFt: 10000,
    });
    expect(highOnly).toEqual([]);
    expect(withGround.map((item) => item.hex)).toEqual(["ae266c"]);
  });

  it("counts only filters that differ from the default map view", () => {
    expect(activeFilterCount(defaults)).toBe(0);
    expect(activeFilterCount({ ...defaults, showGround: true, kind: "military" })).toBe(2);
  });
});
