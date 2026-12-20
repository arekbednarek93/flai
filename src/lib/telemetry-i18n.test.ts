import { describe, expect, it } from "vitest";
import { formatAircraftCategory, formatNavModes } from "./telemetry-i18n";

describe("telemetry i18n", () => {
  it("translates ADS-B emitter categories", () => {
    expect(formatAircraftCategory("A5", "pl")).toBe("Ciężki (A5)");
    expect(formatAircraftCategory("a3", "en")).toBe("Large (A3)");
    expect(formatAircraftCategory("C3", "pl")).toBe("Przeszkoda punktowa (C3)");
    expect(formatAircraftCategory(null, "pl")).toBe("—");
    expect(formatAircraftCategory("Z9", "en")).toBe("Z9");
  });

  it("translates autopilot and navigation modes", () => {
    expect(formatNavModes(["autopilot", "vnav", "lnav", "tcas"], "pl")).toBe(
      "Autopilot, Nawigacja pionowa, Nawigacja pozioma, TCAS",
    );
    expect(formatNavModes(["althold", "approach"], "en")).toBe("Altitude hold, Approach");
    expect(formatNavModes([], "pl")).toBe("—");
    expect(formatNavModes(["custom"], "en")).toBe("custom");
  });
});
