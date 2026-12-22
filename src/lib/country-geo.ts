export interface CountryFeatureProperties {
  iso: string;
  name: string;
}

export type CountryCollection = GeoJSON.FeatureCollection<
  GeoJSON.Polygon | GeoJSON.MultiPolygon,
  CountryFeatureProperties
>;

export function findCountryAt(
  countries: CountryCollection,
  lat: number,
  lon: number,
): CountryFeatureProperties | null {
  for (const feature of countries.features) {
    if (containsPoint(feature.geometry, lon, lat)) {
      return feature.properties;
    }
  }
  return null;
}

export function containsPoint(
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon,
  lon: number,
  lat: number,
): boolean {
  if (geometry.type === "Polygon") {
    return polygonContains(geometry.coordinates, lon, lat);
  }
  return geometry.coordinates.some((polygon) => polygonContains(polygon, lon, lat));
}

function polygonContains(rings: GeoJSON.Position[][], lon: number, lat: number): boolean {
  const [outer, ...holes] = rings;
  if (!outer || !ringContains(outer, lon, lat)) {
    return false;
  }
  return holes.every((hole) => !ringContains(hole, lon, lat));
}

function ringContains(ring: GeoJSON.Position[], lon: number, lat: number): boolean {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index, index += 1) {
    const [lonA, latA] = ring[index] ?? [];
    const [lonB, latB] = ring[previous] ?? [];
    if (lonA == null || latA == null || lonB == null || latB == null) {
      continue;
    }
    const intersects =
      latA > lat !== latB > lat && lon < ((lonB - lonA) * (lat - latA)) / (latB - latA) + lonA;
    if (intersects) {
      inside = !inside;
    }
  }
  return inside;
}
