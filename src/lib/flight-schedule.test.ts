import { describe, expect, it } from "vitest";
import {
  airlineIcaoFromCallsign,
  scheduleForAirports,
  scheduleFromFlightPortrait,
  scheduleLegsFromPortrait,
} from "./flight-schedule";

describe("flight schedule", () => {
  it("reads the airline code from an ICAO callsign", () => {
    expect(airlineIcaoFromCallsign("LOT3843")).toBe("LOT");
    expect(airlineIcaoFromCallsign("7NA")).toBeNull();
  });

  it("prefers a published timetable row and applies the weekday slot", () => {
    const leg = scheduleLegsFromPortrait(
      {
        departures: [
          {
            callsign: "LOT4AG",
            source: "observed",
            org: "WAW",
            dst: "WRO",
            dep: "10:50",
            arr: "11:30",
          },
          {
            callsign: "LOT4AG",
            source: "both",
            org: "WAW",
            dst: "WRO",
            dep: "10:50",
            arr: "11:30",
            weekdays: [{ day: "Fri", dep: "11:35", arr: "12:15" }],
          },
        ],
      },
      "LOT4AG",
      "WAW",
      "WRO",
      "Europe/Warsaw",
      new Date("2026-12-25T12:00:00Z"),
    );

    expect(leg).toEqual({
      origin: "WAW",
      destination: "WRO",
      departure: "11:35",
      arrival: "12:15",
    });
  });

  it("reads departure and arrival from a flight schedule before takeoff", () => {
    expect(
      scheduleFromFlightPortrait(
        {
          route: ["LHR", "WAW"],
          legs: [
            {
              org: "LHR",
              dst: "WAW",
              dep: "10:35",
              arr: "14:10",
              last: "2026-12-21",
            },
          ],
        },
        "Europe/London",
        new Date("2026-12-22T12:00:00Z"),
      ),
    ).toEqual({
      origin: "LHR",
      destination: "WAW",
      departure: "10:35",
      arrival: "14:10",
    });
  });

  it("finds the scheduled times for the current leg", () => {
    expect(
      scheduleForAirports(
        [{ origin: "WAW", destination: "WRO", departure: "13:35", arrival: "14:15" }],
        "waw",
        "WRO",
      )?.departure,
    ).toBe("13:35");
  });
});
