import { describe, expect, it } from "vitest";
import { formatEta, routeProgress } from "./flight-progress";
import type { FlightRoute } from "../types/flight";

const route: FlightRoute = {
  callsign: "LOT7NA",
  callsignIata: "LO7NA",
  airlineCode: "LOT",
  airlineName: "LOT Polish Airlines",
  airports: [],
  origin: {
    icao: "EPWA",
    iata: "WAW",
    name: "Warsaw Chopin Airport",
    city: "Warsaw",
    lat: 52.1657,
    lon: 20.9671,
  },
  destination: {
    icao: "LFPG",
    iata: "CDG",
    name: "Charles de Gaulle International Airport",
    city: "Paris",
    lat: 49.0128,
    lon: 2.55,
  },
};

describe("flight progress", () => {
  it("estimates remaining distance and ETA from ground speed", () => {
    const progress = routeProgress(route, 51.2, 14.0, 400);
    expect(progress.remainingNm).toBeGreaterThan(200);
    expect(progress.percent).toBeGreaterThan(0);
    expect(progress.etaMinutes ?? 0).toBeGreaterThan(20);
  });

  it("formats ETA as hours and minutes", () => {
    expect(formatEta(75, "en")).toBe("1 h 15 min");
    expect(formatEta(75, "pl")).toBe("1 godz. 15 min");
    expect(formatEta(null)).toBe("—");
    expect(formatEta(12)).toBe("12 min");
  });
});
