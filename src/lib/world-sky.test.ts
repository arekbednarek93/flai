import { describe, expect, it } from "vitest";
import type { CountryCollection } from "./country-geo";
import { countWorldSky, isEuCountry } from "./world-sky";
import type { Aircraft } from "../types/flight";

const countries: CountryCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { iso: "PL", name: "Poland" },
      geometry: {
        type: "Polygon",
        coordinates: [[[14, 49], [24, 49], [24, 55], [14, 55], [14, 49]]],
      },
    },
    {
      type: "Feature",
      properties: { iso: "US", name: "United States" },
      geometry: {
        type: "Polygon",
        coordinates: [[[-125, 25], [-66, 25], [-66, 49], [-125, 49], [-125, 25]]],
      },
    },
  ],
};

function plane(hex: string, lat: number, lon: number, onGround = false): Aircraft {
  return {
    hex,
    callsign: hex.toUpperCase(),
    registration: null,
    typeCode: null,
    description: null,
    operator: null,
    lat,
    lon,
    altBaroFt: onGround ? 0 : 32000,
    altGeomFt: null,
    onGround,
    groundSpeedKt: onGround ? 0 : 420,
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
  };
}

describe("world sky", () => {
  it("treats Poland as EU and the United States as outside the EU", () => {
    expect(isEuCountry("PL")).toBe(true);
    expect(isEuCountry("US")).toBe(false);
  });

  it("counts airborne traffic worldwide and inside the EU", () => {
    const counts = countWorldSky(
      [
        plane("aaa111", 52.23, 21.01),
        plane("bbb222", 52.1, 19.4, true),
        plane("ccc333", 40.7, -74.0),
      ],
      countries,
    );

    expect(counts.worldTracked).toBe(3);
    expect(counts.worldAirborne).toBe(2);
    expect(counts.euTracked).toBe(2);
    expect(counts.euAirborne).toBe(1);
  });
});
