import { describe, expect, it } from "vitest";
import { toFlownCollection } from "./flight-path";
import { normalizeOpenSkyTrack } from "./track";
import { speedColor, speedStats, withDerivedSpeeds } from "./track-speed";

describe("track speed", () => {
  it("derives ground speed from OpenSky timestamps and distance", () => {
    const points = normalizeOpenSkyTrack([
      [0, 52.0, 21.0, 10000, 0, false],
      [60, 52.1, 21.0, 10000, 0, false],
      [120, 52.2, 21.0, 10000, 0, false],
    ]);

    expect(points[0]?.timeMs).toBe(0);
    expect(points[1]?.speedKt).toBeGreaterThan(300);
    expect(points[1]?.speedKt).toBeLessThan(400);
    expect(speedStats(points)?.maxKt).toBeGreaterThan(300);
  });

  it("leaves coverage gaps without a guessed speed", () => {
    const points = withDerivedSpeeds([
      { lat: 52.0, lon: 21.0, timeMs: 0 },
      { lat: 54.0, lon: 19.0, timeMs: 20 * 60_000 },
    ]);
    expect(points[1]?.speedKt).toBeNull();
  });

  it("maps slower speeds to green and faster speeds to red", () => {
    expect(speedColor(40)).toBe("#22c55e");
    expect(speedColor(520)).toBe("#ef4444");
    expect(speedColor(430)).toBe("#f97316");
  });

  it("colors flown track segments by speed", () => {
    const collection = toFlownCollection([
      { lat: 52.0, lon: 21.0, speedKt: null },
      { lat: 52.1, lon: 21.0, speedKt: 120 },
      { lat: 52.2, lon: 21.0, speedKt: 480 },
    ]);
    expect(collection.features).toHaveLength(2);
    expect(collection.features[0]?.properties?.color).not.toBe(
      collection.features[1]?.properties?.color,
    );
  });
});
