import { describe, expect, it } from "vitest";
import {
  classifyAirportKind,
  filterAirports,
  findAirportByCode,
  parseOurAirportsCsv,
  safeHttpUrl,
  toAirportCollection,
  airportFilterFromToggles,
  airportToggles,
  visibleAirports,
} from "./airports";

const CSV = `id,ident,type,name,latitude_deg,longitude_deg,elevation_ft,continent,iso_country,iso_region,municipality,scheduled_service,icao_code,iata_code,gps_code,local_code,home_link,wikipedia_link,keywords
1,EPWA,large_airport,Warsaw Chopin Airport,52.1657,20.9671,362,EU,PL,PL-MZ,Warsaw,yes,EPWA,WAW,EPWA,WAW,,,
2,EPKS,medium_airport,Krzesiny Military Air Base,52.3317,16.9664,265,EU,PL,PL-WP,Poznań,no,EPKS,,EPKS,,,,
3,EPBC,small_airport,Babice Airport,52.2685,20.9111,352,EU,PL,PL-MZ,Warsaw,no,EPBC,,EPBC,,,,
4,EPXX,closed,Old Air Base,52.0,21.0,0,EU,PL,PL-MZ,Warsaw,no,EPXX,,EPXX,,,,
5,EPDA,small_airport,"Darłowo Naval Air Base",54.4,16.35,0,EU,PL,PL-ZP,Darłowo,no,EPDA,,EPDA,,,
`;

describe("airports", () => {
  it("classifies military names and keeps civilian city airports", () => {
    expect(classifyAirportKind("Krzesiny Military Air Base", "")).toBe("military");
    expect(classifyAirportKind("Warsaw Chopin Airport", "")).toBe("civilian");
    expect(
      classifyAirportKind("Warsaw Radom Airport", "Radom Military Air Base", true, "RDO"),
    ).toBe("civilian");

    const airports = parseOurAirportsCsv(CSV);
    expect(airports.map((airport) => airport.icao)).toEqual(["EPWA", "EPKS", "EPBC", "EPDA"]);
    expect(airports.find((airport) => airport.icao === "EPWA")?.kind).toBe("civilian");
    expect(airports.find((airport) => airport.icao === "EPKS")?.kind).toBe("military");
    expect(airports.find((airport) => airport.icao === "EPBC")?.size).toBe("small");
  });

  it("filters by radius and kind, then hides small fields when zoomed out", () => {
    const airports = parseOurAirportsCsv(CSV);
    const nearby = filterAirports(airports, 52.23, 21.01, 280, "all");
    expect(nearby.map((airport) => airport.icao).sort()).toEqual(["EPBC", "EPDA", "EPKS", "EPWA"]);
    expect(filterAirports(airports, 52.23, 21.01, 280, "military").map((airport) => airport.icao).sort()).toEqual([
      "EPDA",
      "EPKS",
    ]);
    expect(visibleAirports(nearby, 5).every((airport) => airport.size === "large" || airport.kind === "military")).toBe(
      true,
    );
    expect(visibleAirports(nearby, 7.5).some((airport) => airport.icao === "EPBC")).toBe(true);
    expect(visibleAirports(nearby, 9.2).some((airport) => airport.icao === "EPDA")).toBe(true);
    expect(visibleAirports(nearby, 9.2).some((airport) => airport.icao === "EPBC")).toBe(true);
    expect(filterAirports(airports, 52.23, 21.01, 280, "civilian").map((airport) => airport.icao).sort()).toEqual([
      "EPBC",
      "EPWA",
    ]);
    expect(toAirportCollection(nearby).features.map((feature) => feature.properties?.code)).toEqual(
      expect.arrayContaining(["WAW", "EPKS"]),
    );
  });

  it("finds airports by ICAO or IATA and rejects unsafe links", () => {
    const airports = parseOurAirportsCsv(CSV);
    expect(findAirportByCode(airports, "waw")?.icao).toBe("EPWA");
    expect(findAirportByCode(airports, "EPKS")?.kind).toBe("military");
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("https://example.com")).toBe("https://example.com/");
  });

  it("maps independent civilian and military toggles to an airport filter", () => {
    expect(airportToggles("civilian")).toEqual({ civilian: true, military: false });
    expect(airportFilterFromToggles(true, false)).toBe("civilian");
    expect(airportFilterFromToggles(true, true)).toBe("all");
    expect(airportFilterFromToggles(false, false)).toBe("off");
  });
});
