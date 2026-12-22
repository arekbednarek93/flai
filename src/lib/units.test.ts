import { describe, expect, it } from "vitest";
import {
  altitudeBandLabel,
  altitudeBandShortLabel,
  formatAltitude,
  formatDistanceNm,
  formatInteger,
  formatSpeed,
  formatTime,
  formatVerticalRate,
  nextUnitSystem,
  unitSystemLabel,
} from "./units";

describe("units", () => {
  it("formats thousands for Polish and English locales", () => {
    expect(formatInteger(50000, "pl").replace(/\s/g, " ")).toBe("50 000");
    expect(formatInteger(50000, "en")).toBe("50,000");
    expect(formatInteger(0, "pl")).toBe("0");
  });

  it("formats timestamps with a locale clock pattern", () => {
    expect(formatTime(Date.UTC(2026, 11, 20, 20, 6, 8), "pl")).toMatch(/^\d{1,2}:\d{2}:\d{2}$/);
    expect(formatTime(Date.UTC(2026, 11, 20, 20, 6, 8), "en")).toMatch(
      /^\d{1,2}:\d{2}:\d{2}\s?(AM|PM)$/,
    );
  });

  it("converts aviation values to metric units", () => {
    expect(formatAltitude(10_000, "metric", "en")).toBe("3,048 m AMSL");
    expect(formatAltitude(10_000, "metric", "pl")).toBe("3048 m n.p.m.");
    expect(formatAltitude(40_000, "aviation", "pl").replace(/\s/g, " ")).toBe("40 000 ft");
    expect(formatSpeed(100, "metric", "en")).toBe("185 km/h");
    expect(formatDistanceNm(10, "metric", "en")).toBe("18.5 km");
    expect(formatDistanceNm(10, "metric", "pl")).toBe("18,5 km");
    expect(formatVerticalRate(1000, "metric", "en")).toBe("+5.1 m/s");
    expect(unitSystemLabel("metric", "pl")).toBe("m n.p.m. / km/h / km");
    expect(unitSystemLabel("metric", "en")).toBe("m AMSL / km/h / km");
    expect(altitudeBandLabel("low", "metric", "en")).toBe("< 3,048 m");
    expect(altitudeBandLabel("ground", "aviation", "pl")).toBe("Na ziemi");
    expect(altitudeBandShortLabel("low", "aviation", "pl")).toBe("<10k");
    expect(altitudeBandShortLabel("cruise", "metric", "en")).toBe("3–9 km");
    expect(altitudeBandShortLabel("ground", "aviation", "pl")).toBe("Ziemia");
    expect(nextUnitSystem("aviation")).toBe("metric");
    expect(nextUnitSystem("metric")).toBe("aviation");
  });
});
