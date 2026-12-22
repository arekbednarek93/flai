import { haversineNm } from "@/lib/geo";
import type { TrackPoint } from "@/types/flight";

export const UNKNOWN_SPEED_COLOR = "#64748b";
export const FALLBACK_TRAIL_COLOR = "#a5f3fc";

const MIN_DT_MS = 2_000;
const MAX_DT_MS = 8 * 60_000;
const MAX_SPEED_KT = 700;

export const SPEED_COLOR_STOPS = [
  { kt: 40, color: "#22c55e" },
  { kt: 140, color: "#84cc16" },
  { kt: 240, color: "#eab308" },
  { kt: 340, color: "#f59e0b" },
  { kt: 430, color: "#f97316" },
  { kt: 520, color: "#ef4444" },
] as const;

export interface SpeedSegment {
  from: TrackPoint;
  to: TrackPoint;
  speedKt: number | null;
}

export function deriveSegmentSpeedKt(from: TrackPoint, to: TrackPoint): number | null {
  if (typeof to.speedKt === "number" && Number.isFinite(to.speedKt) && to.speedKt >= 0) {
    return clampSpeed(to.speedKt);
  }
  return deriveFromTime(from, to);
}

export function withDerivedSpeeds(points: TrackPoint[]): TrackPoint[] {
  if (points.length === 0) {
    return [];
  }

  const raw: Array<number | null> = [points[0]?.speedKt ?? null];
  const locked = [typeof points[0]?.speedKt === "number"];
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index]!;
    const known = typeof point.speedKt === "number" && Number.isFinite(point.speedKt);
    locked.push(known);
    raw.push(known ? clampSpeed(point.speedKt!) : deriveFromTime(points[index - 1]!, point));
  }
  const smoothed = smoothSpeeds(raw, locked);
  return points.map((point, index) => ({
    ...point,
    speedKt: smoothed[index] ?? null,
  }));
}

export function speedSegments(points: TrackPoint[]): SpeedSegment[] {
  const enriched = withDerivedSpeeds(points);
  const segments: SpeedSegment[] = [];
  for (let index = 1; index < enriched.length; index += 1) {
    const from = enriched[index - 1]!;
    const to = enriched[index]!;
    segments.push({ from, to, speedKt: to.speedKt ?? null });
  }
  return segments;
}

export function speedColor(speedKt: number | null): string {
  if (speedKt == null || !Number.isFinite(speedKt)) {
    return UNKNOWN_SPEED_COLOR;
  }
  const first = SPEED_COLOR_STOPS[0]!;
  const last = SPEED_COLOR_STOPS[SPEED_COLOR_STOPS.length - 1]!;
  if (speedKt <= first.kt) {
    return first.color;
  }
  if (speedKt >= last.kt) {
    return last.color;
  }
  for (let index = 1; index < SPEED_COLOR_STOPS.length; index += 1) {
    const right = SPEED_COLOR_STOPS[index]!;
    const left = SPEED_COLOR_STOPS[index - 1]!;
    if (speedKt <= right.kt) {
      const t = (speedKt - left.kt) / (right.kt - left.kt);
      return mixHex(left.color, right.color, t);
    }
  }
  return last.color;
}

export function speedStats(points: TrackPoint[]): {
  minKt: number;
  maxKt: number;
  currentKt: number | null;
} | null {
  const speeds = withDerivedSpeeds(points)
    .map((point) => point.speedKt)
    .filter((speed): speed is number => typeof speed === "number");
  if (speeds.length === 0) {
    return null;
  }
  return {
    minKt: Math.min(...speeds),
    maxKt: Math.max(...speeds),
    currentKt: speeds.at(-1) ?? null,
  };
}

function deriveFromTime(from: TrackPoint, to: TrackPoint): number | null {
  if (from.timeMs == null || to.timeMs == null) {
    return null;
  }
  const dtMs = to.timeMs - from.timeMs;
  if (dtMs < MIN_DT_MS || dtMs > MAX_DT_MS) {
    return null;
  }
  const speedKt = haversineNm(from.lat, from.lon, to.lat, to.lon) / (dtMs / 3_600_000);
  if (!Number.isFinite(speedKt) || speedKt < 0 || speedKt > MAX_SPEED_KT) {
    return null;
  }
  return speedKt;
}

function clampSpeed(speedKt: number): number | null {
  if (speedKt < 0 || speedKt > MAX_SPEED_KT) {
    return null;
  }
  return speedKt;
}

function smoothSpeeds(
  values: Array<number | null>,
  locked: boolean[],
): Array<number | null> {
  return values.map((value, index) => {
    if (value == null || locked[index]) {
      return value;
    }
    const window = [values[index - 1], value, values[index + 1]].filter(
      (item): item is number => typeof item === "number",
    );
    if (window.length < 3) {
      return value;
    }
    window.sort((a, b) => a - b);
    return window[1] ?? value;
  });
}

function mixHex(left: string, right: string, t: number): string {
  const a = hexToRgb(left);
  const b = hexToRgb(right);
  const mix = a.map((channel, index) => Math.round(channel + (b[index]! - channel) * t));
  return `#${mix.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
