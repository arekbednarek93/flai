import { describe, expect, it } from "vitest";
import { normalizeAltitudeRange, sanitizePreferences } from "./preferences";

describe("preferences", () => {
  it("keeps altitude range ordered", () => {
    expect(normalizeAltitudeRange(30000, 10000)).toEqual({
      minAltFt: 10000,
      maxAltFt: 30000,
    });
  });

  it("drops invalid persisted locale and units", () => {
    expect(
      sanitizePreferences({
        locale: "de",
        units: "imperial",
        basemap: "satellite",
      }),
    ).toEqual({
      locale: "pl",
      units: "aviation",
      airportFilter: "civilian",
    });
  });

  it("migrates the old all-airports default to civilian only", () => {
    expect(sanitizePreferences({ airportFilter: "all" }).airportFilter).toBe("civilian");
    expect(
      sanitizePreferences({ airportFilter: "all", airportScopeVersion: 2 }).airportFilter,
    ).toBe("all");
    expect(sanitizePreferences({ airportFilter: "military" }).airportFilter).toBe("military");
  });
});
