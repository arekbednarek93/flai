import { altitudeBand } from "@/lib/classify";
import { interpolatePosition } from "@/lib/geo";
import type { Aircraft } from "@/types/flight";

export interface InterpolatedAircraft extends Aircraft {
  renderLat: number;
  renderLon: number;
}

export function interpolateAircraft(
  aircraft: Aircraft[],
  fetchedAt: number,
  now: number,
  enableMotion: boolean,
): InterpolatedAircraft[] {
  return aircraft.map((item) => {
    if (!enableMotion) {
      return { ...item, renderLat: item.lat, renderLon: item.lon };
    }
    const ageSec = Math.max(0, (now - fetchedAt) / 1000) + (item.seenPosSec ?? 0);
    const next = interpolatePosition(
      item.lat,
      item.lon,
      item.onGround ? 0 : item.groundSpeedKt,
      item.trackDeg,
      Math.min(ageSec, 20),
    );
    return { ...item, renderLat: next.lat, renderLon: next.lon };
  });
}

export function toAircraftCollection(
  aircraft: InterpolatedAircraft[],
  selectedHex: string | null,
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: aircraft.map((item) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [item.renderLon, item.renderLat],
      },
      properties: {
        hex: item.hex,
        callsign: item.callsign ?? item.hex.toUpperCase(),
        track: item.trackDeg ?? 0,
        icon: `${item.icon}-${altitudeBand(item.onGround, item.altBaroFt, item.emergency)}`,
        selected: item.hex === selectedHex ? 1 : 0,
        emergency: item.emergency ? 1 : 0,
      },
    })),
  };
}

export function toEmergencyCollection(
  aircraft: InterpolatedAircraft[],
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: aircraft
      .filter((item) => item.emergency)
      .map((item) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [item.renderLon, item.renderLat],
        },
        properties: { hex: item.hex },
      })),
  };
}

export function toTrailCollection(
  points: Array<{ lat: number; lon: number }>,
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  return {
    type: "FeatureCollection",
    features:
      points.length >= 2
        ? [
            {
              type: "Feature",
              geometry: {
                type: "LineString",
                coordinates: points.map((point) => [point.lon, point.lat]),
              },
              properties: {},
            },
          ]
        : [],
  };
}
