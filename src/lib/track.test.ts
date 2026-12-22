import { describe, expect, it } from "vitest";
import { buildFlownPath, toRemainingCollection } from "./flight-path";
import { appendTrackPoint, normalizeOpenSkyTrack } from "./track";
import type { FlightRoute } from "../types/flight";

describe("track", () => {
  it("normalizes OpenSky path rows and drops invalid points", () => {
    const points = normalizeOpenSkyTrack([
      [1, 52.16, 20.97, 0, 151, false],
      [2, null, 20.9, 100, 180, false],
      [3, 52.07, 20.96, 900, 214, false],
    ]);
    expect(points).toEqual([
      { lat: 52.16, lon: 20.97, timeMs: 1000, speedKt: null },
      { lat: 52.07, lon: 20.96, timeMs: 3000, speedKt: null },
    ]);
  });

  it("builds a flown path from history and keeps the remaining leg ahead of the aircraft", () => {
    const flown = buildFlownPath(
      [
        { lat: 52.16, lon: 20.97 },
        { lat: 51.9, lon: 19.8 },
      ],
      [],
      { lat: 51.54, lon: 17.52 },
      { lat: 52.1657, lon: 20.9671 },
    );
    expect(flown[0]).toMatchObject({ lat: 52.16, lon: 20.97 });
    expect(flown.at(-1)).toMatchObject({ lat: 51.54, lon: 17.52 });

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
    const remaining = toRemainingCollection(route, { lat: 51.54, lon: 17.52 });
    const coordinates = remaining.features[0]?.geometry.coordinates ?? [];
    expect(coordinates[0]).toEqual([17.52, 51.54]);
    expect(coordinates.at(-1)).toEqual([2.55, 49.0128]);
  });

  it("does not duplicate a nearly identical live point", () => {
    const points = appendTrackPoint([{ lat: 51.54, lon: 17.52 }], {
      lat: 51.5401,
      lon: 17.5201,
    });
    expect(points).toHaveLength(1);
  });
});
