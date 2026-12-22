import { describe, expect, it } from "vitest";
import { isCargoAircraft } from "./cargo";

const civilian = {
  callsign: "LOT7NA",
  typeCode: "B38M",
  description: "BOEING 737 MAX 8",
  operator: "LOT",
  military: false,
};

describe("cargo", () => {
  it("keeps passenger flights out of the cargo filter", () => {
    expect(isCargoAircraft(civilian)).toBe(false);
  });

  it("detects cargo from operator, callsign, type, or description", () => {
    expect(isCargoAircraft({ ...civilian, operator: "Federal Express" })).toBe(true);
    expect(isCargoAircraft({ ...civilian, callsign: "UPS214" })).toBe(true);
    expect(isCargoAircraft({ ...civilian, typeCode: "B744F" })).toBe(true);
    expect(isCargoAircraft({ ...civilian, description: "BOEING 747-400 FREIGHTER" })).toBe(true);
    expect(isCargoAircraft({ ...civilian, typeCode: "BLCF" })).toBe(true);
  });

  it("does not treat mixed passenger charters or military transports as cargo", () => {
    expect(isCargoAircraft({ ...civilian, callsign: "ABR142", typeCode: "B738" })).toBe(false);
    expect(
      isCargoAircraft({
        callsign: "RCH401",
        typeCode: "C17",
        description: "CARGO",
        operator: "USAF",
        military: true,
      }),
    ).toBe(false);
    expect(isCargoAircraft({ ...civilian, typeCode: "F16" })).toBe(false);
  });
});
