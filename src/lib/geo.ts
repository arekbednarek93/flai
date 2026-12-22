const EARTH_RADIUS_M = 6_371_008.8;
const METERS_PER_NM = 1852;
const KNOTS_TO_MPS = 0.514444;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function wrapLongitude(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180;
}

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const dPhi = toRadians(lat2 - lat1);
  const dLambda = toRadians(lon2 - lon1);
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function haversineNm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  return haversineMeters(lat1, lon1, lat2, lon2) / METERS_PER_NM;
}

export function destinationPoint(
  lat: number,
  lon: number,
  bearingDeg: number,
  distanceM: number,
): { lat: number; lon: number } {
  if (distanceM === 0) {
    return { lat, lon };
  }

  const delta = distanceM / EARTH_RADIUS_M;
  const theta = toRadians(bearingDeg);
  const phi1 = toRadians(lat);
  const lambda1 = toRadians(lon);

  const sinPhi1 = Math.sin(phi1);
  const cosPhi1 = Math.cos(phi1);
  const sinDelta = Math.sin(delta);
  const cosDelta = Math.cos(delta);

  const phi2 = Math.asin(sinPhi1 * cosDelta + cosPhi1 * sinDelta * Math.cos(theta));
  const lambda2 =
    lambda1 +
    Math.atan2(
      Math.sin(theta) * sinDelta * cosPhi1,
      cosDelta - sinPhi1 * Math.sin(phi2),
    );

  return { lat: toDegrees(phi2), lon: wrapLongitude(toDegrees(lambda2)) };
}

export function knotsToMetersPerSecond(knots: number): number {
  return knots * KNOTS_TO_MPS;
}

export function interpolatePosition(
  lat: number,
  lon: number,
  groundSpeedKt: number | null,
  trackDeg: number | null,
  elapsedSec: number,
): { lat: number; lon: number } {
  if (
    groundSpeedKt == null ||
    trackDeg == null ||
    groundSpeedKt <= 0 ||
    elapsedSec <= 0
  ) {
    return { lat, lon };
  }

  const distanceM = knotsToMetersPerSecond(groundSpeedKt) * elapsedSec;
  return destinationPoint(lat, lon, trackDeg, distanceM);
}

export const MAX_POINT_RADIUS_NM = 250;
export const MAX_VIEWPORT_RADIUS_NM = 1200;
const VIEWPORT_RADIUS_PAD = 1.08;

export function clampRadiusNm(radiusNm: number): number {
  if (!Number.isFinite(radiusNm)) {
    return 50;
  }
  return Math.min(MAX_POINT_RADIUS_NM, Math.max(5, Math.round(radiusNm)));
}

export function clampViewportRadiusNm(radiusNm: number): number {
  if (!Number.isFinite(radiusNm)) {
    return 50;
  }
  return Math.min(MAX_VIEWPORT_RADIUS_NM, Math.max(5, Math.round(radiusNm)));
}

export function viewportRadiusNm(
  centerLat: number,
  centerLon: number,
  corners: Array<{ lat: number; lon: number }>,
): number {
  const farthest = corners.reduce((max, corner) => {
    return Math.max(max, haversineNm(centerLat, centerLon, corner.lat, corner.lon));
  }, 0);
  return clampViewportRadiusNm(farthest * VIEWPORT_RADIUS_PAD);
}

export function interpolateGreatCircle(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  fraction: number,
): { lat: number; lon: number } {
  const phi1 = toRadians(lat1);
  const lambda1 = toRadians(lon1);
  const phi2 = toRadians(lat2);
  const lambda2 = toRadians(lon2);
  const delta =
    2 *
    Math.asin(
      Math.min(
        1,
        Math.sqrt(
          Math.sin((phi2 - phi1) / 2) ** 2 +
            Math.cos(phi1) * Math.cos(phi2) * Math.sin((lambda2 - lambda1) / 2) ** 2,
        ),
      ),
    );

  if (delta === 0) {
    return { lat: lat1, lon: lon1 };
  }

  const a = Math.sin((1 - fraction) * delta) / Math.sin(delta);
  const b = Math.sin(fraction * delta) / Math.sin(delta);
  const x = a * Math.cos(phi1) * Math.cos(lambda1) + b * Math.cos(phi2) * Math.cos(lambda2);
  const y = a * Math.cos(phi1) * Math.sin(lambda1) + b * Math.cos(phi2) * Math.sin(lambda2);
  const z = a * Math.sin(phi1) + b * Math.sin(phi2);

  return {
    lat: toDegrees(Math.atan2(z, Math.sqrt(x * x + y * y))),
    lon: wrapLongitude(toDegrees(Math.atan2(y, x))),
  };
}

export function greatCircleLine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  steps = 64,
): Array<[number, number]> {
  const points: Array<[number, number]> = [[lon1, lat1]];
  for (let index = 1; index < steps; index += 1) {
    const point = interpolateGreatCircle(lat1, lon1, lat2, lon2, index / steps);
    points.push([point.lon, point.lat]);
  }
  points.push([lon2, lat2]);
  return points;
}

export function quantizeViewport(viewport: {
  lat: number;
  lon: number;
  radiusNm: number;
  zoom: number;
}): {
  lat: number;
  lon: number;
  radiusNm: number;
  zoom: number;
} {
  const radiusNm = clampViewportRadiusNm(Math.ceil(viewport.radiusNm / 10) * 10);
  return {
    lat: Number(viewport.lat.toFixed(2)),
    lon: Number(viewport.lon.toFixed(2)),
    radiusNm,
    zoom: viewport.zoom,
  };
}
