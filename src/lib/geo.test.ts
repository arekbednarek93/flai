import { describe, expect, it } from "vitest";
import {
  clampRadiusNm,
  destinationPoint,
  haversineNm,
  greatCircleLine,
  interpolatePosition,
  quantizeViewport,
} from "./geo";

describe("geo", () => {
  it("computes a known Warsaw-Krakow distance", () => {
    const distance = haversineNm(52.2297, 21.0122, 50.0647, 19.945);
    expect(distance).toBeGreaterThan(130);
    expect(distance).toBeLessThan(145);
  });

  it("moves north by roughly one degree over 60 NM", () => {
    const next = destinationPoint(0, 0, 0, 60 * 1852);
    expect(Math.abs(next.lat - 1)).toBeLessThan(0.02);
    expect(Math.abs(next.lon)).toBeLessThan(0.001);
  });

  it("does not interpolate without speed or track", () => {
    const next = interpolatePosition(52.2, 21.0, null, 90, 10);
    expect(next).toEqual({ lat: 52.2, lon: 21.0 });
  });

  it("clamps viewport radius to API limits", () => {
    expect(clampRadiusNm(1)).toBe(5);
    expect(clampRadiusNm(400)).toBe(250);
  });

  it("quantizes viewport so tiny camera jitter does not change the query", () => {
    const first = quantizeViewport({ lat: 50.1233, lon: 21.5651, radiusNm: 6, zoom: 11 });
    const second = quantizeViewport({ lat: 50.1241, lon: 21.566, radiusNm: 7, zoom: 11.2 });
    expect(first.lat).toBe(second.lat);
    expect(first.lon).toBe(second.lon);
    expect(first.radiusNm).toBe(second.radiusNm);
    expect(first.radiusNm).toBe(10);
  });

  it("builds a great-circle line that starts and ends at the airports", () => {
    const line = greatCircleLine(52.1657, 20.9671, 49.0128, 2.55, 8);
    expect(line[0]?.[0]).toBeCloseTo(20.9671, 3);
    expect(line[0]?.[1]).toBeCloseTo(52.1657, 3);
    expect(line.at(-1)?.[0]).toBeCloseTo(2.55, 3);
    expect(line.at(-1)?.[1]).toBeCloseTo(49.0128, 3);
  });
});
