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
    expect(t("pl", "liveRadar")).toBe("Darmowy radar na żywo");
    expect(t("en", "liveRadar")).toBe("Free live radar");
    expect(t("pl", "creatorName")).toBe("Arkadiusz Bednarek");
    expect(t("en", "creatorEmail")).toBe("arekbednarek93@gmail.com");
    expect(t("pl", "creatorRole")).toBe("Twórca i developer FLAI");
    expect(t("en", "aboutGithub")).toBe("github.com/arekbednarek93/flai");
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

  it("localizes country names from ISO codes", () => {
    expect(formatCountryName("PL", "pl")).toBe("Polska");
    expect(formatCountryName("ET", "en")).toBe("Ethiopia");
    expect(formatCountryLabel("Ethiopia", "pl", "ET")).toBe("Etiopia");
    expect(formatCountryLabel("Germany", "pl")).toBe("Niemcy");
    expect(formatCountryLabel("United Kingdom", "en")).toBe("United Kingdom");
    expect(formatCountryName("DE", "de")).toBe("Deutschland");
    expect(formatCountryLabel(null, "pl")).toBe("—");
  });
});
