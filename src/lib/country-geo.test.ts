import { describe, expect, it } from "vitest";
import { findCountryAt, type CountryCollection } from "./country-geo";

const SAMPLE: CountryCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { iso: "PL", name: "Poland" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [14.1, 49.0],
            [24.2, 49.0],
            [24.2, 54.9],
            [14.1, 54.9],
            [14.1, 49.0],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { iso: "DE", name: "Germany" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [5.8, 47.2],
            [15.0, 47.2],
            [15.0, 55.1],
            [5.8, 55.1],
            [5.8, 47.2],
          ],
        ],
      },
    },
  ],
};

describe("country geo", () => {
  it("finds Poland and Germany from map coordinates", () => {
    expect(findCountryAt(SAMPLE, 52.23, 21.01)?.iso).toBe("PL");
    expect(findCountryAt(SAMPLE, 52.52, 13.4)?.iso).toBe("DE");
    expect(findCountryAt(SAMPLE, 0, 0)).toBeNull();
  });
});
