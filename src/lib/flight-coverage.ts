import {
  clampRadiusNm,
  clampViewportRadiusNm,
  destinationPoint,
  haversineNm,
  MAX_POINT_RADIUS_NM,
} from "@/lib/geo";

export const TILE_RADIUS_NM = 250;
export const MAX_COVERAGE_QUERIES = 28;
const TILE_STEP_NM = 310;
const TARGET_STEP_NM = 160;

export interface CoverageQuery {
  lat: number;
  lon: number;
  radiusNm: number;
}

function offsetPoint(
  lat: number,
  lon: number,
  eastNm: number,
  northNm: number,
): { lat: number; lon: number } {
  const north = destinationPoint(lat, lon, northNm >= 0 ? 0 : 180, Math.abs(northNm) * 1852);
  return destinationPoint(north.lat, north.lon, eastNm >= 0 ? 90 : 270, Math.abs(eastNm) * 1852);
}

function coverageTargets(
  lat: number,
  lon: number,
  radiusNm: number,
): Array<{ lat: number; lon: number }> {
  const reach = radiusNm * 0.98;
  const steps = Math.ceil(reach / TARGET_STEP_NM);
  const targets: Array<{ lat: number; lon: number }> = [];

  for (let northStep = -steps; northStep <= steps; northStep += 1) {
    for (let eastStep = -steps; eastStep <= steps; eastStep += 1) {
      const eastNm = eastStep * TARGET_STEP_NM;
      const northNm = northStep * TARGET_STEP_NM;
      if (Math.hypot(eastNm, northNm) > reach) {
        continue;
      }
      targets.push(offsetPoint(lat, lon, eastNm, northNm));
    }
  }

  for (let bearing = 0; bearing < 360; bearing += 15) {
    targets.push(destinationPoint(lat, lon, bearing, reach * 1852));
  }

  return targets.length > 0 ? targets : [{ lat, lon }];
}

function candidateTiles(
  lat: number,
  lon: number,
  radiusNm: number,
): CoverageQuery[] {
  const steps = Math.ceil(radiusNm / TILE_STEP_NM);
  const tiles: CoverageQuery[] = [];
  for (let northStep = -steps; northStep <= steps; northStep += 1) {
    for (let eastStep = -steps; eastStep <= steps; eastStep += 1) {
      const eastNm = eastStep * TILE_STEP_NM;
      const northNm = northStep * TILE_STEP_NM;
      if (Math.hypot(eastNm, northNm) > radiusNm + TILE_RADIUS_NM) {
        continue;
      }
      const point = offsetPoint(lat, lon, eastNm, northNm);
      tiles.push({
        lat: point.lat,
        lon: point.lon,
        radiusNm: TILE_RADIUS_NM,
      });
    }
  }
  return tiles;
}

function coversTarget(tile: CoverageQuery, target: { lat: number; lon: number }): boolean {
  return haversineNm(tile.lat, tile.lon, target.lat, target.lon) <= tile.radiusNm;
}

export function coverageQueries(lat: number, lon: number, radiusNm: number): CoverageQuery[] {
  const radius = clampViewportRadiusNm(radiusNm);
  if (radius <= MAX_POINT_RADIUS_NM) {
    return [{ lat, lon, radiusNm: clampRadiusNm(radius) }];
  }

  const targets = coverageTargets(lat, lon, radius);
  const remaining = new Set(targets.map((_, index) => index));
  const selected: CoverageQuery[] = [];
  const candidates = candidateTiles(lat, lon, radius);

  while (remaining.size > 0 && selected.length < MAX_COVERAGE_QUERIES) {
    let best: CoverageQuery | null = null;
    let bestHits: number[] = [];
    for (const candidate of candidates) {
      if (selected.some((tile) => tile.lat === candidate.lat && tile.lon === candidate.lon)) {
        continue;
      }
      const hits = [...remaining].filter((index) => coversTarget(candidate, targets[index]!));
      if (hits.length > bestHits.length) {
        best = candidate;
        bestHits = hits;
      }
    }
    if (!best || bestHits.length === 0) {
      break;
    }
    selected.push(best);
    for (const index of bestHits) {
      remaining.delete(index);
    }
  }

  return selected.length > 0 ? selected : [{ lat, lon, radiusNm: MAX_POINT_RADIUS_NM }];
}

export function aircraftInViewport(
  aircraftLat: number,
  aircraftLon: number,
  viewportLat: number,
  viewportLon: number,
  radiusNm: number,
): boolean {
  return haversineNm(viewportLat, viewportLon, aircraftLat, aircraftLon) <= radiusNm;
}
