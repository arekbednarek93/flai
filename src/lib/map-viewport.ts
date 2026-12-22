import type { Map as MapLibreMap } from "maplibre-gl";
import { viewportRadiusNm } from "@/lib/geo";
import type { MapViewport } from "@/types/flight";

export function readMapViewport(map: MapLibreMap): MapViewport {
  const center = map.getCenter();
  const bounds = map.getBounds();
  const corners = [
    bounds.getNorthWest(),
    bounds.getNorthEast(),
    bounds.getSouthWest(),
    bounds.getSouthEast(),
  ].map((corner) => ({ lat: corner.lat, lon: corner.lng }));

  return {
    lat: center.lat,
    lon: center.lng,
    radiusNm: viewportRadiusNm(center.lat, center.lng, corners),
    zoom: map.getZoom(),
  };
}
