import { describe, expect, it } from "vitest";
import {
  aircraftCountLabel,
  DEFAULT_LOCALE,
  formatCountryLabel,
  formatCountryName,
  LOCALES,
  messageKeys,
  t,
} from "./i18n";

describe("i18n", () => {
  it("defaults to Polish", () => {
    expect(DEFAULT_LOCALE).toBe("pl");
    expect(t("pl", "liveRadar")).toBe("Radar na żywo");
    expect(t("en", "liveRadar")).toBe("Live radar");
  });

  it("pluralizes aircraft counts in Polish", () => {
    expect(aircraftCountLabel(1, "pl")).toBe("1 samolot w widoku");
    expect(aircraftCountLabel(3, "pl")).toBe("3 samoloty w widoku");
    expect(aircraftCountLabel(12, "pl")).toBe("12 samolotów w widoku");
    expect(aircraftCountLabel(22, "pl")).toBe("22 samoloty w widoku");
    expect(aircraftCountLabel(2, "en")).toBe("2 aircraft in view");
    expect(aircraftCountLabel(0, "pl")).toBe("0 samolotów w widoku");
  });

  it("keeps Polish and English dictionaries complete", () => {
    for (const locale of LOCALES.map((item) => item.id)) {
      for (const key of messageKeys()) {
        expect(t(locale, key).length).toBeGreaterThan(0);
      }
    }
  });

  it("translates previously leftover interface labels", () => {
    expect(t("pl", "squawk")).toBe("Kod transpondera");
    expect(t("pl", "operator")).toBe("Przewoźnik");
    expect(t("pl", "status")).toBe("Stan");
    expect(t("pl", "eta")).toBe("Szac. przylot");
    expect(t("pl", "mach")).toBe("Liczba Macha");
    expect(t("pl", "dep")).toBe("Odlot");
    expect(t("pl", "arr")).toBe("Przylot");
    expect(t("en", "altitudeAmsl")).toBe("m AMSL");
    expect(t("pl", "reopenDetails")).toBe("Szczegóły lotu");
    expect(t("pl", "mapZoomIn")).toBe("Przybliż");
    expect(t("en", "mapZoomIn")).toBe("Zoom in");
  });

  it("localizes country names from ISO codes", () => {
    expect(formatCountryName("PL", "pl")).toBe("Polska");
    expect(formatCountryName("ET", "en")).toBe("Ethiopia");
    expect(formatCountryLabel("Ethiopia", "pl", "ET")).toBe("Etiopia");
    expect(formatCountryLabel(null, "pl")).toBe("—");
  });
});
