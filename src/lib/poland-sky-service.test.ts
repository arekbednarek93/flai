import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Aircraft, FlightsResponse } from "@/types/flight";

const getFlights = vi.fn();

vi.mock("@/lib/flights-service", () => ({
  getFlights: (...args: unknown[]) => getFlights(...args),
}));

vi.mock("@/lib/world-sky-service", () => ({
  getWorldSkyCounts: async () => ({
    worldAirborne: 6200,
    worldTracked: 7000,
    euAirborne: 1800,
    euTracked: 2100,
  }),
}));

function plane(hex: string, lat: number, lon: number): Aircraft {
  return {
    hex,
    callsign: hex.toUpperCase(),
    registration: null,
    typeCode: null,
    description: null,
    operator: null,
    lat,
    lon,
    altBaroFt: 32000,
    altGeomFt: null,
    onGround: false,
    groundSpeedKt: 410,
    trackDeg: 90,
    navHeadingDeg: null,
    verticalRateFpm: 0,
    squawk: null,
    category: null,
    seenSec: 0,
    seenPosSec: 0,
    military: false,
    cargo: false,
    icon: "jet",
    emergency: false,
  };
}

function response(aircraft: Aircraft[]): FlightsResponse {
  return {
    aircraft,
    source: "adsb.lol",
    fetchedAt: Date.now(),
    now: Date.now(),
    cached: false,
  };
}

describe("poland sky service", () => {
  beforeEach(() => {
    getFlights.mockReset();
    vi.resetModules();
  });

  it("keeps facts when one Poland query fails", async () => {
    getFlights
      .mockResolvedValueOnce(response([plane("aaa111", 52.23, 21.01)]))
      .mockRejectedValueOnce(Object.assign(new Error("rate limited"), { status: 429 }));

    const { getPolandSkyFacts } = await import("./poland-sky-service");
    const facts = await getPolandSkyFacts();
    expect(facts.airborne).toBe(1);
    expect(facts.highest?.hex).toBe("aaa111");
    expect(facts.worldAirborne).toBe(6200);
    expect(facts.euAirborne).toBe(1800);
  });
});
