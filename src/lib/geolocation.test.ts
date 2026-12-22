import { describe, expect, it } from "vitest";
import { isLocationDenied, readUserLocation } from "./geolocation";

describe("geolocation", () => {
  it("accepts a real coordinate pair and rejects invalid values", () => {
    expect(
      readUserLocation({
        coords: { latitude: 50.0614, longitude: 19.9366 },
      } as GeolocationPosition),
    ).toEqual({ lat: 50.0614, lon: 19.9366 });
    expect(
      readUserLocation({
        coords: { latitude: Number.NaN, longitude: 19.9366 },
      } as GeolocationPosition),
    ).toBeNull();
  });

  it("detects a denied location permission", () => {
    expect(isLocationDenied({ code: 1 })).toBe(true);
    expect(isLocationDenied({ code: 2 })).toBe(false);
  });
});
