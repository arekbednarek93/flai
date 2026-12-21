import { LngLatBounds, type Map as MapLibreMap } from "maplibre-gl";
import { resolveAirportSelection } from "@/lib/airport-selection";
import type { MapAirport } from "@/lib/airports";
import { viewportRadiusNm } from "@/lib/geo";
import { emphasizeRouteLayers } from "@/lib/map-route-layers";
import { drawerTransitionMs } from "@/lib/drawer-transition";
import { useRadarStore } from "@/store/radar-store";
import type { FlightRoute, RouteAirport } from "@/types/flight";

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

function isFiniteCoord(airport: RouteAirport | null | undefined): airport is RouteAirport {
  return Boolean(
    airport &&
      Number.isFinite(airport.lat) &&
      Number.isFinite(airport.lon) &&
      Math.abs(airport.lat) <= 90,
  );
}

export function routeFitPoints(route: FlightRoute | null | undefined): Array<[number, number]> {
  if (!route) {
    return [];
  }
  const airports = route.airports?.length ? route.airports : [route.origin, route.destination];
  return airports.filter(isFiniteCoord).map((airport) => [airport.lon, airport.lat]);
}

export function fitRouteOnMap(map: MapLibreMap, route: FlightRoute | null | undefined): boolean {
  const points = routeFitPoints(route);
  if (points.length < 2) {
    return false;
  }

  const bounds = new LngLatBounds(points[0], points[0]);
  for (const point of points.slice(1)) {
    bounds.extend(point);
  }

  const canvas = map.getCanvas();
  const compact = canvas.clientWidth < 1024;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const padding = {
    top: compact ? 128 : 116,
    bottom: compact ? 112 : 96,
    left: compact ? 36 : 72,
    right: compact ? 36 : 72,
  };

  try {
    emphasizeRouteLayers(map, true);
    map.fitBounds(bounds, {
      padding,
      duration: reduceMotion ? 0 : 900,
      maxZoom: 7,
    });
    return true;
  } catch {
    return false;
  }
}

export function bindMapCameraEvents(getMap: () => MapLibreMap | null): () => void {
  let fitTimer = 0;

  const onCenter = (event: Event) => {
    const detail = (event as CustomEvent<{ lat: number; lon: number }>).detail;
    const map = getMap();
    if (!map || !detail || !Number.isFinite(detail.lat) || !Number.isFinite(detail.lon)) {
      return;
    }
    map.easeTo({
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
    const store = useRadarStore.getState();
    store.setFollowSelected(false);
    store.closeDetails();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.clearTimeout(fitTimer);
    fitTimer = window.setTimeout(() => {
      const currentMap = getMap();
      if (currentMap) {
        fitRouteOnMap(currentMap, detail);
      }
    }, Math.round(drawerTransitionMs(reduceMotion) * 0.55));
  };

  window.addEventListener("flai:center", onCenter);
  window.addEventListener("flai:fit-route", onFitRoute);
  return () => {
    window.clearTimeout(fitTimer);
    window.removeEventListener("flai:center", onCenter);
    window.removeEventListener("flai:fit-route", onFitRoute);
  };
}
