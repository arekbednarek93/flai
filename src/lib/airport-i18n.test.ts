import { describe, expect, it } from "vitest";
import { localizeAirportCity, localizeAirportName } from "./airport-i18n";

describe("airport i18n", () => {
  it("translates Polish military and civil airport names", () => {
    expect(localizeAirportName("Łask Air Base", "pl", "EPLK")).toBe("Baza lotnicza Łask");
    expect(localizeAirportName("Krzesiny Military Air Base", "pl", "EPKS")).toBe(
      "Baza lotnicza Poznań-Krzesiny",
    );
    expect(localizeAirportName("Warsaw Chopin Airport", "pl", "EPWA")).toBe(
      "Lotnisko Chopina w Warszawie",
    );
    expect(localizeAirportName("Piotrków Trybunalski-Bujny Airfield", "pl", "EPPT")).toBe(
      "Lotnisko Piotrków Trybunalski-Bujny",
    );
  });

  it("translates generic English airport names and keeps English locale unchanged", () => {
    expect(localizeAirportName("Kamieńsk-Orla Góra Airfield", "pl")).toBe(
      "Lotnisko Kamieńsk-Orla Góra",
    );
    expect(localizeAirportName("Brzeziny Airfield", "pl")).toBe("Lotnisko Brzeziny");
    expect(localizeAirportName("Oksywie Air Base / Gdynia-Kosakowo Airfield", "pl")).toBe(
      "Baza lotnicza Oksywie / Lotnisko Gdynia-Kosakowo",
    );
    expect(localizeAirportName("Kraków Rakowice-Czyżyny Airport (Disused)", "pl")).toBe(
      "Lotnisko Kraków Rakowice-Czyżyny (nieczynne)",
    );
    expect(localizeAirportName("Łask Air Base", "en", "EPLK")).toBe("Łask Air Base");
    expect(localizeAirportCity("Warsaw", "pl")).toBe("Warszawa");
    expect(localizeAirportCity("Łask", "pl")).toBe("Łask");
  });
});
