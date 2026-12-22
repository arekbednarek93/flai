import { greatCircleLine } from "@/lib/geo";
import { appendTrackPoint } from "@/lib/track";
import {
  FALLBACK_TRAIL_COLOR,
  speedColor,
  speedSegments,
} from "@/lib/track-speed";
import type { FlightRoute, TrackPoint } from "@/types/flight";

export function buildFlownPath(
  track: TrackPoint[],
  liveTrail: TrackPoint[],
  aircraft: TrackPoint | null,
  origin: TrackPoint | null,
): TrackPoint[] {
  let points = [...track];

  if (points.length === 0 && origin && aircraft) {
    return greatCircleLine(origin.lat, origin.lon, aircraft.lat, aircraft.lon, 24).map(
      ([lon, lat]) => ({ lat, lon }),
    );
  }

  if (origin && points[0]) {
    const farFromOrigin =
      Math.abs(points[0].lat - origin.lat) > 0.15 ||
      Math.abs(points[0].lon - origin.lon) > 0.15;
    if (farFromOrigin) {
      points = [origin, ...points];
    }
  }

  for (const point of liveTrail) {
    points = appendTrackPoint(points, point);
  }
  if (aircraft) {
    points = appendTrackPoint(points, aircraft, 0.0002);
  }
  return points;
}

export function toFlownCollection(
  points: TrackPoint[],
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  const segments = speedSegments(points);
  const hasSpeed = segments.some((segment) => segment.speedKt != null);

  return {
    type: "FeatureCollection",
    features: segments.map((segment) => ({
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates: [
          [segment.from.lon, segment.from.lat],
          [segment.to.lon, segment.to.lat],
        ],
      },
      properties: {
        speedKt: segment.speedKt,
        color: hasSpeed ? speedColor(segment.speedKt) : FALLBACK_TRAIL_COLOR,
      },
    })),
  };
}

export function selectedPathCollections(
  track: TrackPoint[],
  liveTrail: TrackPoint[],
  aircraft: TrackPoint | null,
  route: FlightRoute | null,
) {
  return {
    flown: toFlownCollection(
      buildFlownPath(track, liveTrail, aircraft, route?.origin ?? null),
    ),
    remaining: toRemainingCollection(route, aircraft),
  };
}

export function toRemainingCollection(
  route: FlightRoute | null,
  aircraft: TrackPoint | null,
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  if (!route || !aircraft) {
    return { type: "FeatureCollection", features: [] };
  }

  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: greatCircleLine(
            aircraft.lat,
            aircraft.lon,
            route.destination.lat,
            route.destination.lon,
          ),
        },
        properties: {},
      },
    ],
  };
}
