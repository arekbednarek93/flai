import { describe, expect, it } from "vitest";
import { destinationPoint, haversineNm } from "./geo";
import { coverageQueries } from "./flight-coverage";

describe("flight coverage", () => {
  it("uses one point query when the window fits the ADS-B radius", () => {
    expect(coverageQueries(52.23, 21.01, 180)).toEqual([
      { lat: 52.23, lon: 21.01, radiusNm: 180 },
    ]);
  });

  it("covers a wide desktop window with overlapping point queries", () => {
    const queries = coverageQueries(52.23, 21.01, 450);
    const edge = destinationPoint(52.23, 21.01, 90, 430 * 1852);

    expect(queries.length).toBeGreaterThan(1);
    expect(queries.every((query) => query.radiusNm <= 250)).toBe(true);
    expect(
      queries.some((query) => haversineNm(query.lat, query.lon, edge.lat, edge.lon) <= query.radiusNm),
    ).toBe(true);
  });

  it("covers the visible window instead of only a few edge points", () => {
    for (const radius of [300, 500, 900]) {
      const queries = coverageQueries(52.23, 21.01, radius);
      let missed = 0;
      let total = 0;
      for (let bearing = 0; bearing < 360; bearing += 20) {
        for (const fraction of [0.35, 0.7, 0.95]) {
          const point = destinationPoint(52.23, 21.01, bearing, radius * fraction * 1852);
          total += 1;
          if (!queries.some((query) => haversineNm(query.lat, query.lon, point.lat, point.lon) <= query.radiusNm)) {
            missed += 1;
          }
        }
      }
      expect(queries.length).toBeLessThanOrEqual(28);
      expect(missed / total).toBeLessThan(0.05);
    }
  });
});
