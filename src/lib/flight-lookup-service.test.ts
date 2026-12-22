import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/upstream", () => ({
  fetchJson: vi.fn(),
}));

import { fetchJson } from "@/lib/upstream";
import { lookupFlight } from "./flight-lookup-service";

const fetchJsonMock = vi.mocked(fetchJson);

function adsbAircraft(callsign: string, hex = "48ae21") {
  return {
    ac: [
      {
        hex,
        flight: `${callsign}  `,
        r: "SP-LSB",
        t: "B789",
        lat: 52.3,
        lon: 19.5,
        alt_baro: 12000,
        gs: 320,
        track: 90,
      },
    ],
  };
}

describe("lookupFlight", () => {
  beforeEach(() => {
    fetchJsonMock.mockReset();
  });

  it("resolves an IATA flight number to the live ICAO callsign", async () => {
    fetchJsonMock.mockImplementation(async (url: string) => {
      if (url.includes("adsbdb.com/v0/callsign/LO5ED")) {
        return {
          response: {
            flightroute: {
              callsign: "LO5ED",
              callsign_iata: "LO5ED",
              airline: { icao: "LOT" },
            },
          },
        };
      }
      if (url.includes("/callsign/LO5ED")) {
        return { ac: [] };
      }
      if (url.includes("/callsign/LOT5ED")) {
        return adsbAircraft("LOT5ED");
      }
      throw new Error(`unexpected url ${url}`);
    });

    const result = await lookupFlight("LO5ED");
    expect(result.resolvedCallsign).toBe("LOT5ED");
    expect(result.aircraft?.hex).toBe("48ae21");
    expect(result.source).toBe("adsb.lol");
  });

  it("falls back to the registration lookup when the query is a tail number", async () => {
    fetchJsonMock.mockImplementation(async (url: string) => {
      if (url.includes("/callsign/")) {
        return { ac: [] };
      }
      if (url.includes("adsbdb.com")) {
        return { response: {} };
      }
      if (url.includes("/registration/SP-LVA")) {
        return adsbAircraft("LOT2HJ", "48af00");
      }
      throw new Error(`unexpected url ${url}`);
    });

    const result = await lookupFlight("SP-LVA");
    expect(result.aircraft?.registration).toBe("SP-LSB");
    expect(result.source).toBe("adsb.fi");
  });
});
