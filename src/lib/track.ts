import { withDerivedSpeeds } from "@/lib/track-speed";
import type { TrackPoint } from "@/types/flight";

export function normalizeOpenSkyTrack(path: unknown): TrackPoint[] {
  if (!Array.isArray(path)) {
    return [];
  }

  const points: TrackPoint[] = [];
  for (const row of path) {
    if (!Array.isArray(row) || row.length < 3) {
      continue;
    }
    const timeSec = row[0];
    const lat = row[1];
    const lon = row[2];
    if (typeof lat !== "number" || typeof lon !== "number") {
      continue;
    }
    const previous = points.at(-1);
    if (previous && previous.lat === lat && previous.lon === lon) {
      continue;
    }
    points.push({
      lat,
      lon,
      timeMs: typeof timeSec === "number" ? timeSec * 1000 : null,
    });
  }
  return withDerivedSpeeds(points);
}

export function appendTrackPoint(
  points: TrackPoint[],
  next: TrackPoint,
  minDelta = 0.0008,
): TrackPoint[] {
  const last = points.at(-1);
  if (
    last &&
    Math.abs(last.lat - next.lat) < minDelta &&
    Math.abs(last.lon - next.lon) < minDelta
  ) {
    return points;
  }
  return [...points, next];
}
