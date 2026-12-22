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
      skyFactsEnabled: true,
      atcBoundaries: false,
    });
  });

  it("keeps ATC boundaries from valid settings", () => {
    expect(sanitizePreferences({ atcBoundaries: true }).atcBoundaries).toBe(true);
    expect(sanitizePreferences({}).atcBoundaries).toBe(false);
  });

  it("keeps sky facts disabled only when the user turned them off", () => {
    expect(sanitizePreferences({ skyFactsEnabled: false }).skyFactsEnabled).toBe(false);
    expect(sanitizePreferences({}).skyFactsEnabled).toBe(true);
  });

  it("migrates the old all-airports default to civilian only", () => {
    expect(sanitizePreferences({ airportFilter: "all" }).airportFilter).toBe("civilian");
    expect(
      sanitizePreferences({ airportFilter: "all", airportScopeVersion: 2 }).airportFilter,
    ).toBe("all");
    expect(sanitizePreferences({ airportFilter: "military" }).airportFilter).toBe("military");
  });
});
