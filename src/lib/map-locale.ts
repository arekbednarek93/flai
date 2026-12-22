import { NavigationControl, type Map as MapLibreMap } from "maplibre-gl";
import { t, type Locale } from "@/lib/i18n";

export function mapLibreLocale(locale: Locale): Record<string, string> {
  return {
    "AttributionControl.ToggleAttribution": t(locale, "mapToggleAttribution"),
    "Map.Title": t(locale, "mapTitle"),
    "NavigationControl.ResetBearing": t(locale, "mapResetNorth"),
    "NavigationControl.ZoomIn": t(locale, "mapZoomIn"),
    "NavigationControl.ZoomOut": t(locale, "mapZoomOut"),
  };
}

function setControlLabel(element: Element | null, label: string): void {
  if (!(element instanceof HTMLElement)) {
    return;
  }
  element.setAttribute("aria-label", label);
  element.setAttribute("title", label);
}

export function collapseMapAttribution(map: MapLibreMap): void {
  const attrib = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
  if (!(attrib instanceof HTMLElement)) {
    return;
  }
  attrib.classList.add("maplibregl-compact");
  attrib.classList.remove("maplibregl-compact-show");
  attrib.removeAttribute("open");
}

export function addLocalizedMapControls(map: MapLibreMap, locale: Locale): void {
  map.addControl(new NavigationControl({ showCompass: true }), "bottom-left");
  applyMapLibreLocale(map, locale);
}

export function applyMapLibreLocale(map: MapLibreMap, locale: Locale): void {
  const root = map.getContainer();
  const canvas = map.getCanvas();
  canvas.setAttribute("aria-label", t(locale, "mapTitle"));
  setControlLabel(root.querySelector(".maplibregl-ctrl-zoom-in"), t(locale, "mapZoomIn"));
  setControlLabel(root.querySelector(".maplibregl-ctrl-zoom-out"), t(locale, "mapZoomOut"));
  setControlLabel(root.querySelector(".maplibregl-ctrl-compass"), t(locale, "mapResetNorth"));
  setControlLabel(
    root.querySelector(".maplibregl-ctrl-attrib-button"),
    t(locale, "mapToggleAttribution"),
  );
  collapseMapAttribution(map);
}
