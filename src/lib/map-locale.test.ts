import { describe, expect, it } from "vitest";
import { mapLibreLocale } from "./map-locale";

describe("map locale", () => {
  it("returns Polish and English MapLibre control labels", () => {
    expect(mapLibreLocale("pl")["NavigationControl.ZoomIn"]).toBe("Przybliż");
    expect(mapLibreLocale("pl")["Map.Title"]).toBe("Mapa");
    expect(mapLibreLocale("en")["NavigationControl.ZoomOut"]).toBe("Zoom out");
    expect(mapLibreLocale("en")["AttributionControl.ToggleAttribution"]).toBe("Toggle attribution");
  });
});
