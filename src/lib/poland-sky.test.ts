import { describe, expect, it } from "vitest";
import { aircraftFactLabel, buildPolandSkyFacts, isInsidePoland, mergeAircraftByHex } from "./poland-sky";
import type { Aircraft } from "../types/flight";

function plane(partial: Partial<Aircraft> & Pick<Aircraft, "hex" | "lat" | "lon">): Aircraft {
  return {
    callsign: partial.callsign ?? partial.hex.toUpperCase(),
    registration: null,
    typeCode: null,
    description: null,
    operator: null,
    altBaroFt: 30000,
    altGeomFt: null,
    onGround: false,
    groundSpeedKt: 400,
    trackDeg: 90,
    navHeadingDeg: null,
    verticalRateFpm: 0,
    squawk: null,
    category: null,
    seenSec: 0,
    seenPosSec: 0,
    military: false,
    cargo: false,
    icon: "jet",
    emergency: false,
    ...partial,
  };
}

describe("poland sky", () => {
  it("keeps Warsaw inside Poland and Berlin outside", () => {
    expect(isInsidePoland(52.23, 21.01)).toBe(true);
    expect(isInsidePoland(52.52, 13.4)).toBe(false);
  });

  it("merges duplicate aircraft and summarizes traffic over Poland", () => {
    const warsaw = plane({
      hex: "aaa111",
      lat: 52.23,
      lon: 21.01,
      altBaroFt: 36000,
      groundSpeedKt: 420,
      verticalRateFpm: 1800,
    });
    const krakowGround = plane({
      hex: "bbb222",
      lat: 50.08,
      lon: 19.78,
      onGround: true,
      altBaroFt: 0,
      groundSpeedKt: 0,
    });
    const berlin = plane({ hex: "ccc333", lat: 52.52, lon: 13.4, military: true });
    const helicopter = plane({
      hex: "ddd444",
      lat: 51.1,
      lon: 17.03,
      icon: "helicopter",
      altBaroFt: 1800,
      groundSpeedKt: 90,
      verticalRateFpm: -1400,
    });
    const emergency = plane({
      hex: "eee555",
      lat: 54.35,
      lon: 18.65,
      emergency: true,
      altBaroFt: 12000,
    });
    const merged = mergeAircraftByHex([[warsaw, berlin], [warsaw, krakowGround, helicopter, emergency]]);
    const facts = buildPolandSkyFacts(merged);

    expect(merged).toHaveLength(5);
    expect(facts.airborne).toBe(3);
    expect(facts.onGround).toBe(1);
    expect(facts.military).toBe(0);
    expect(facts.helicopters).toBe(1);
    expect(facts.cargo).toBe(0);
    expect(facts.worldAirborne).toBeNull();
    expect(facts.emergency).toBe(1);
    expect(facts.highest?.hex).toBe("aaa111");
    expect(facts.fastest?.hex).toBe("aaa111");
    const bogus = plane({
      hex: "fff666",
      lat: 52.4,
      lon: 21.2,
      groundSpeedKt: 3136,
    });
    expect(buildPolandSkyFacts([warsaw, bogus]).fastest?.hex).toBe("aaa111");
    expect(facts.lowest?.hex).toBe("ddd444");
    expect(facts.climbing?.hex).toBe("aaa111");
    expect(facts.descending?.hex).toBe("ddd444");
    expect(aircraftFactLabel(warsaw)).toBe("AAA111");
  });
});
