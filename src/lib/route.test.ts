import { describe, expect, it } from "vitest";
import {
  normalizeCallsign,
  pickCurrentLeg,
  routeFromAdsbdb,
  routeFromVrs,
  withCurrentLeg,
} from "./route";
import { toRouteAirportCollection, toRouteLineCollection } from "./route-geojson";
import type { FlightRoute, RouteAirport } from "../types/flight";

const waw: RouteAirport = {
  icao: "EPWA",
  iata: "WAW",
  name: "Warsaw Chopin Airport",
  city: "Warsaw",
  lat: 52.1657,
  lon: 20.9671,
};
const cdg: RouteAirport = {
  icao: "LFPG",
  iata: "CDG",
  name: "Charles de Gaulle International Airport",
  city: "Paris",
  lat: 49.0128,
  lon: 2.55,
};
const jfk: RouteAirport = {
  icao: "KJFK",
  iata: "JFK",
  name: "John F Kennedy International Airport",
  city: "New York",
  lat: 40.6413,
  lon: -73.7781,
};

describe("route", () => {
  it("normalizes a VRS route payload", () => {
    const route = routeFromVrs(
      {
        callsign: "LOT7NA",
        airline_code: "LOT",
        _airports: [waw, cdg],
      },
      51.2,
      14.1,
    );

    expect(route?.origin.iata).toBe("WAW");
    expect(route?.destination.iata).toBe("CDG");
  });

  it("picks the multi-leg segment closest to the aircraft", () => {
    const first = pickCurrentLeg([waw, cdg, jfk], 50.8, 12.4);
    const second = pickCurrentLeg([waw, cdg, jfk], 45.2, -30.1);

    expect(first?.origin.icao).toBe("EPWA");
    expect(first?.destination.icao).toBe("LFPG");
    expect(second?.origin.icao).toBe("LFPG");
    expect(second?.destination.icao).toBe("KJFK");
  });

  it("draws the route through the current aircraft position", () => {
    const route: FlightRoute = {
      callsign: "LOT7NA",
      callsignIata: "LO7NA",
      airlineCode: "LOT",
      airlineName: "LOT Polish Airlines",
      airports: [waw, cdg],
      origin: waw,
      destination: cdg,
    };
    const line = toRouteLineCollection(route, { lat: 51.54, lon: 17.52 });
    const coordinates = line.features[0]?.geometry.coordinates ?? [];

    expect(coordinates[0]).toEqual([waw.lon, waw.lat]);
    expect(coordinates.at(-1)).toEqual([cdg.lon, cdg.lat]);
    expect(coordinates.some(([lon, lat]) => lon === 17.52 && lat === 51.54)).toBe(true);
  });

  it("labels departure and arrival airports", () => {
    const route: FlightRoute = {
      callsign: "LOT7NA",
      callsignIata: "LO7NA",
      airlineCode: "LOT",
      airlineName: "LOT Polish Airlines",
      airports: [waw, cdg],
      origin: waw,
      destination: cdg,
    };
    expect(toRouteAirportCollection(route, "en").features.map((feature) => feature.properties)).toEqual([
      { id: "EPWA", icao: "EPWA", code: "WAW", city: "Warsaw", role: "origin", roleLabel: "Departure" },
      { id: "LFPG", icao: "LFPG", code: "CDG", city: "Paris", role: "destination", roleLabel: "Arrival" },
    ]);
    expect(toRouteAirportCollection(route, "pl").features.map((feature) => feature.properties)).toEqual([
      { id: "EPWA", icao: "EPWA", code: "WAW", city: "Warsaw", role: "origin", roleLabel: "Odlot" },
      { id: "LFPG", icao: "LFPG", code: "CDG", city: "Paris", role: "destination", roleLabel: "Przylot" },
    ]);
  });

  it("accepts padded callsigns and rejects invalid ones", () => {
    expect(normalizeCallsign(" lot7na ")).toBe("LOT7NA");
    expect(normalizeCallsign("!!!")).toBeNull();
  });

  it("reads an ADSBdb route and keeps the IATA flight number", () => {
    const route = routeFromAdsbdb(
      {
        response: {
          flightroute: {
            callsign: "LOT7NA",
            callsign_iata: "LO7NA",
            airline: { icao: "LOT", name: "LOT Polish Airlines" },
            origin: { icao_code: "EPWA", iata_code: "WAW", name: waw.name, municipality: "Warsaw", latitude: waw.lat, longitude: waw.lon },
            destination: { icao_code: "LFPG", iata_code: "CDG", name: cdg.name, municipality: "Paris", latitude: cdg.lat, longitude: cdg.lon },
          },
        },
      },
      51.2,
      14.1,
    );
    expect(route?.callsignIata).toBe("LO7NA");
    expect(route?.airlineName).toBe("LOT Polish Airlines");
    expect(
      withCurrentLeg(
        { ...route!, airports: [waw, cdg, jfk] },
        45.2,
        -30.1,
      ).destination.icao,
    ).toBe("KJFK");
  });
});
