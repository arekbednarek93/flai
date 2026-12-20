import { describe, expect, it } from "vitest";
import { parseOurAirportsCsv } from "./airports";
import {
  airportCodeFromProperties,
  fallbackAirportFromFeature,
} from "./airport-selection";

const CSV = `id,ident,type,name,latitude_deg,longitude_deg,elevation_ft,continent,iso_country,iso_region,municipality,scheduled_service,icao_code,iata_code,gps_code,local_code,home_link,wikipedia_link,keywords
1,EPWA,large_airport,Warsaw Chopin Airport,52.1657,20.9671,362,EU,PL,PL-MZ,Warsaw,yes,EPWA,WAW,EPWA,WAW,https://www.lotnisko-chopina.pl,https://pl.wikipedia.org/wiki/Lotnisko_Chopina_w_Warszawie,
`;

describe("airport selection", () => {
  it("reads ICAO or IATA codes from map features", () => {
    expect(airportCodeFromProperties({ id: "epwa" })).toBe("EPWA");
    expect(airportCodeFromProperties({ code: "waw" })).toBe("WAW");
    expect(airportCodeFromProperties({})).toBeNull();
  });

  it("builds a fallback airport from a route marker", () => {
    expect(
      fallbackAirportFromFeature({ code: "WAW", city: "Warsaw", icao: "EPWA" }, 20.9671, 52.1657),
    ).toMatchObject({
      icao: "EPWA",
      iata: "WAW",
      city: "Warsaw",
      lat: 52.1657,
      lon: 20.9671,
    });
  });

  it("parses elevation, country, and public airport links", () => {
    const [airport] = parseOurAirportsCsv(CSV);
    expect(airport).toMatchObject({
      icao: "EPWA",
      elevationFt: 362,
      country: "PL",
      region: "PL-MZ",
      scheduledService: true,
      homeUrl: "https://www.lotnisko-chopina.pl/",
      wikipediaUrl: "https://pl.wikipedia.org/wiki/Lotnisko_Chopina_w_Warszawie",
    });
  });
});
