import { greatCircleLine } from "@/lib/geo";
import { t, type Locale } from "@/lib/i18n";
import type { FlightRoute } from "@/types/flight";

export interface RouteAircraftPoint {
  lat: number;
  lon: number;
}

function joinRouteThroughAircraft(
  route: FlightRoute,
  aircraft: RouteAircraftPoint,
): Array<[number, number]> {
  const toAircraft = greatCircleLine(
    route.origin.lat,
    route.origin.lon,
    aircraft.lat,
    aircraft.lon,
    32,
  );
  const fromAircraft = greatCircleLine(
    aircraft.lat,
    aircraft.lon,
    route.destination.lat,
    route.destination.lon,
    32,
  );
  return [...toAircraft, ...fromAircraft.slice(1)];
}

export function toRouteLineCollection(
  route: FlightRoute | null,
  aircraft: RouteAircraftPoint | null = null,
): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  if (!route) {
    return { type: "FeatureCollection", features: [] };
  }

  const coordinates = aircraft
    ? joinRouteThroughAircraft(route, aircraft)
    : greatCircleLine(
        route.origin.lat,
        route.origin.lon,
        route.destination.lat,
        route.destination.lon,
      );

  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates,
        },
        properties: {},
      },
    ],
  };
}

export function toRouteAirportCollection(
  route: FlightRoute | null,
  locale: Locale = "pl",
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  if (!route) {
    return { type: "FeatureCollection", features: [] };
  }

  return {
    type: "FeatureCollection",
    features: [route.origin, route.destination].map((airport, index) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [airport.lon, airport.lat],
      },
      properties: {
        id: airport.icao,
        icao: airport.icao,
        code: airport.iata ?? airport.icao,
        city: airport.city ?? airport.name,
        role: index === 0 ? "origin" : "destination",
        roleLabel: index === 0 ? t(locale, "dep") : t(locale, "arr"),
      },
    })),
  };
}
