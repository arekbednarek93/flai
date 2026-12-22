import { describe, expect, it } from "vitest";
import { pickFlightSnapshot } from "./flight-snapshot";
import type { FlightsResponse } from "../types/flight";

const near: FlightsResponse = {
  aircraft: [],
  source: "adsb.fi",
  fetchedAt: 1,
  now: 1,
  cached: false,
};

const wide: FlightsResponse = {
  ...near,
  fetchedAt: 2,
};

describe("pickFlightSnapshot", () => {
  it("shows the nearby flights before the wide window finishes", () => {
    expect(pickFlightSnapshot(near, wide, false)?.fetchedAt).toBe(1);
  });

  it("switches to the wide window when that response is ready", () => {
    expect(pickFlightSnapshot(near, wide, true)?.fetchedAt).toBe(2);
  });
});
