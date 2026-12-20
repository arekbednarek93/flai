import type { Map as MapLibreMap } from "maplibre-gl";
import { resolveAirportSelection } from "@/lib/airport-selection";
import type { MapAirport } from "@/lib/airports";
import { viewportRadiusNm } from "@/lib/geo";
import type { FlightRoute } from "@/types/flight";

export function focusAircraft(map: MapLibreMap, lon: number, lat: number): void {
  map.easeTo({ center: [lon, lat], duration: 600 });
}

export function bindAirportFocus(
  map: MapLibreMap,
  onSelect?: (feature: GeoJSON.Feature, lon: number, lat: number) => void,
): void {
  const focusAirport = (event: { features?: GeoJSON.Feature[] }) => {
    const feature = event.features?.[0];
    const geometry = feature?.geometry;
    if (geometry?.type === "Point") {
      const [lon, lat] = geometry.coordinates;
      map.easeTo({
        center: [lon, lat],
        zoom: Math.max(map.getZoom(), 9),
        duration: 600,
      });
      if (feature) {
        onSelect?.(feature, lon, lat);
      }
    }
  };
  const airportLayers = [
    "route-airport-points",
    "route-airport-labels",
    "city-airport-points",
    "city-airport-labels",
  ];
  for (const layer of airportLayers) {
    map.on("click", layer, focusAirport);
    map.on("mouseenter", layer, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", layer, () => {
      map.getCanvas().style.cursor = "";
    });
  }
}

export function bindAirportSelection(
  map: MapLibreMap,
  getAirports: () => MapAirport[],
  onSelect: (airport: MapAirport) => void,
): void {
  bindAirportFocus(map, (feature, lon, lat) => {
    void resolveAirportSelection(feature.properties, lon, lat, getAirports()).then((airport) => {
      if (airport) {
        onSelect(airport);
      }
    });
  });
}

export function followAircraftCamera(
  map: MapLibreMap,
  lat: number,
  lon: number,
  timestamp: number,
  lastFollowViewportAt: { current: number },
  setViewport: (viewport: {
    lat: number;
    lon: number;
    radiusNm: number;
    zoom: number;
  }) => void,
): void {
  map.jumpTo({
    center: [lon, lat],
    pitch: map.getPitch(),
    bearing: map.getBearing(),
  });
  if (timestamp - lastFollowViewportAt.current <= 5000) {
    return;
  }
  const corner = map.getBounds().getNorthEast();
  setViewport({
    lat,
    lon,
    radiusNm: viewportRadiusNm(lat, lon, corner.lat, corner.lng),
    zoom: map.getZoom(),
  });
  lastFollowViewportAt.current = timestamp;
}

export function bindAircraftSelection(
  map: MapLibreMap,
  aircraftLayer: string,
  onSelect: (hex: string) => void,
): void {
  map.on("click", aircraftLayer, (event) => {
    const hex = event.features?.[0]?.properties?.hex;
    if (typeof hex === "string") {
      onSelect(hex);
    }
  });
}

export function bindMapCameraEvents(getMap: () => MapLibreMap | null): () => void {
  const onCenter = (event: Event) => {
    const detail = (event as CustomEvent<{ lat: number; lon: number }>).detail;
    const map = getMap();
    map?.easeTo({
      center: [detail.lon, detail.lat],
      zoom: Math.max(map.getZoom(), 8),
      duration: 700,
    });
  };

  const onFitRoute = (event: Event) => {
    const detail = (event as CustomEvent<FlightRoute>).detail;
    const map = getMap();
    if (!map || !detail) {
      return;
    }
    map.fitBounds(
      [
        [
          Math.min(detail.origin.lon, detail.destination.lon),
          Math.min(detail.origin.lat, detail.destination.lat),
        ],
        [
          Math.max(detail.origin.lon, detail.destination.lon),
          Math.max(detail.origin.lat, detail.destination.lat),
        ],
      ],
      { padding: 80, duration: 700, maxZoom: 7 },
    );
  };

  window.addEventListener("flai:center", onCenter);
  window.addEventListener("flai:fit-route", onFitRoute);
  return () => {
    window.removeEventListener("flai:center", onCenter);
    window.removeEventListener("flai:fit-route", onFitRoute);
  };
}
