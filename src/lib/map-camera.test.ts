import { beforeEach, describe, expect, it, vi } from "vitest";
import { isUserCameraGesture, releaseFollowOnUserGesture, routeFitPoints } from "./map-camera";
import type { FlightRoute, RouteAirport } from "../types/flight";

const setFollowSelected = vi.fn();

vi.mock("../store/radar-store", () => ({
  useRadarStore: {
    getState: () => ({ setFollowSelected }),
  },
}));

const ewr: RouteAirport = {
  icao: "KEWR",
  iata: "EWR",
  name: "Newark Liberty International Airport",
  city: "Newark",
  lat: 40.6925,
  lon: -74.1687,
};

const waw: RouteAirport = {
  icao: "EPWA",
  iata: "WAW",
  name: "Warsaw Chopin Airport",
  city: "Warsaw",
  lat: 52.1657,
  lon: 20.9671,
};

const route: FlightRoute = {
  callsign: "LOT16M",
  callsignIata: "LO16M",
  airlineCode: "LOT",
  airlineName: "LOT Polish Airlines",
  airports: [ewr, waw],
  origin: ewr,
  destination: waw,
};

describe("route camera fit", () => {
  it("collects finite airport coordinates for the full route", () => {
    expect(routeFitPoints(route)).toEqual([
      [-74.1687, 40.6925],
      [20.9671, 52.1657],
    ]);
  });

  it("drops invalid coordinates instead of throwing", () => {
    expect(
      routeFitPoints({
        ...route,
        airports: [{ ...ewr, lon: Number.NaN }, waw],
      }),
    ).toEqual([[20.9671, 52.1657]]);
    expect(routeFitPoints(null)).toEqual([]);
  });

  it("treats only gestures with a DOM event as user camera input", () => {
    expect(isUserCameraGesture({ originalEvent: {} })).toBe(true);
    expect(isUserCameraGesture({})).toBe(false);
    expect(isUserCameraGesture(undefined)).toBe(false);
  });
});

describe("follow camera release", () => {
  beforeEach(() => {
    setFollowSelected.mockReset();
  });

  it("unlocks follow when the user pans or zooms the map", () => {
    const followRef = { current: true };
    expect(releaseFollowOnUserGesture({ originalEvent: {} }, followRef)).toBe(true);
    expect(followRef.current).toBe(false);
    expect(setFollowSelected).toHaveBeenCalledWith(false);
  });

  it("keeps follow locked for programmatic camera moves", () => {
    const followRef = { current: true };
    expect(releaseFollowOnUserGesture({}, followRef)).toBe(false);
    expect(followRef.current).toBe(true);
    expect(setFollowSelected).not.toHaveBeenCalled();
  });
});
