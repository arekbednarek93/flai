import { describe, expect, it } from "vitest";
import { routeFitPoints } from "./map-camera";
import type { FlightRoute, RouteAirport } from "../types/flight";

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
});
