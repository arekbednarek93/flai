import { describe, expect, it } from "vitest";
import {
  flightLookupCandidates,
  flightSharePath,
  looksLikeRegistration,
  normalizeFlightQuery,
} from "./flight-query";

describe("flight query", () => {
  it("normalizes passenger flight numbers and rejects unsafe input", () => {
    expect(normalizeFlightQuery(" lo 5ed ")).toBe("LO5ED");
    expect(normalizeFlightQuery("SP-LVA")).toBe("SP-LVA");
    expect(normalizeFlightQuery("https://example.com")).toBeNull();
  });

  it("builds ICAO callsign candidates from an IATA flight number", () => {
    expect(
      flightLookupCandidates("LO5ED", {
        callsign: "LO5ED",
        callsignIata: "LO5ED",
        airlineIcao: "LOT",
      }),
    ).toEqual(["LO5ED", "LOT5ED"]);
  });

  it("recognizes registrations and builds a share path", () => {
    expect(looksLikeRegistration("SP-LVA")).toBe(true);
    expect(looksLikeRegistration("LO5ED")).toBe(false);
    expect(flightSharePath("LO5ED")).toBe("/?flight=LO5ED");
  });

  it("does not invent an ICAO candidate without an airline code", () => {
    expect(flightLookupCandidates("LO5ED", null)).toEqual(["LO5ED"]);
  });
});
