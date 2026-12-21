import { haversineNm } from "@/lib/geo";

export type AirportKind = "civilian" | "military";
export type AirportSize = "large" | "medium" | "small";
export type AirportFilter = "all" | "civilian" | "military" | "off";

export function airportToggles(filter: AirportFilter): { civilian: boolean; military: boolean } {
  return {
    civilian: filter === "all" || filter === "civilian",
    military: filter === "all" || filter === "military",
  };
}

export function airportFilterFromToggles(civilian: boolean, military: boolean): AirportFilter {
  if (civilian && military) {
    return "all";
  }
  if (civilian) {
    return "civilian";
  }
  if (military) {
    return "military";
  }
  return "off";
}

export interface MapAirport {
  id: string;
  icao: string;
  iata: string | null;
  name: string;
  city: string | null;
  lat: number;
  lon: number;
  kind: AirportKind;
  size: AirportSize;
  elevationFt: number | null;
  country: string | null;
  region: string | null;
  scheduledService: boolean;
  wikipediaUrl: string | null;
  homeUrl: string | null;
}

export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function findAirportByCode(airports: MapAirport[], code: string): MapAirport | null {
  const needle = code.trim().toUpperCase();
  if (!needle) {
    return null;
  }
  return (
    airports.find((airport) => airport.icao === needle || airport.iata === needle || airport.id === needle) ??
    null
  );
}

const MILITARY_PATTERN =
  /\b(military|air base|airbase|air force|naval air|army airfield|afb|baza lotnicza|lotnisko wojskowe)\b/i;

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }

  if (cell || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function airportSize(type: string): AirportSize | null {
  if (type === "large_airport") return "large";
  if (type === "medium_airport") return "medium";
  if (type === "small_airport") return "small";
  return null;
}

export function classifyAirportKind(
  name: string,
  keywords: string,
  scheduledService = false,
  iata: string | null = null,
): AirportKind {
  if (MILITARY_PATTERN.test(name)) {
    return "military";
  }
  if (scheduledService || iata) {
    return "civilian";
  }
  return MILITARY_PATTERN.test(keywords) ? "military" : "civilian";
}

export function parseOurAirportsCsv(text: string): MapAirport[] {
  const rows = parseCsv(text);
  const header = rows[0] ?? [];
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  const airports: MapAirport[] = [];

  for (const row of rows.slice(1)) {
    const size = airportSize(row[index.type] ?? "");
    const lat = Number(row[index.latitude_deg]);
    const lon = Number(row[index.longitude_deg]);
    const name = (row[index.name] ?? "").trim();
    if (!size || !name || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      continue;
    }

    const iata = (row[index.iata_code] ?? "").trim().toUpperCase() || null;
    const kind = classifyAirportKind(
      name,
      row[index.keywords] ?? "",
      (row[index.scheduled_service] ?? "").toLowerCase() === "yes",
      iata,
    );
    if (kind === "civilian" && size === "small") {
      continue;
    }

    const icao = (row[index.icao_code] || row[index.gps_code] || row[index.ident] || "")
      .trim()
      .toUpperCase();
    if (!icao) {
      continue;
    }

    const elevation = Number(row[index.elevation_ft]);
    airports.push({
      id: icao,
      icao,
      iata,
      name,
      city: (row[index.municipality] ?? "").trim() || null,
      lat,
      lon,
      kind,
      size,
      elevationFt: Number.isFinite(elevation) ? elevation : null,
      country: (row[index.iso_country] ?? "").trim().toUpperCase() || null,
      region: (row[index.iso_region] ?? "").trim() || null,
      scheduledService: (row[index.scheduled_service] ?? "").toLowerCase() === "yes",
      wikipediaUrl: safeHttpUrl((row[index.wikipedia_link] ?? "").trim() || null),
      homeUrl: safeHttpUrl((row[index.home_link] ?? "").trim() || null),
    });
  }

  return airports;
}

export function filterAirports(
  airports: MapAirport[],
  lat: number,
  lon: number,
  radiusNm: number,
  kind: AirportFilter = "all",
): MapAirport[] {
  if (kind === "off") {
    return [];
  }
  return airports.filter((airport) => {
    if (kind !== "all" && airport.kind !== kind) {
      return false;
    }
    return haversineNm(lat, lon, airport.lat, airport.lon) <= radiusNm;
  });
}

export function visibleAirports(airports: MapAirport[], zoom: number): MapAirport[] {
  if (zoom >= 9) {
    return airports;
  }
  if (zoom >= 7.2) {
    return airports.filter((airport) => airport.size !== "small");
  }
  return airports.filter((airport) => airport.size === "large" || airport.kind === "military");
}

export function toAirportCollection(
  airports: MapAirport[],
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: "FeatureCollection",
    features: airports.map((airport) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [airport.lon, airport.lat],
      },
      properties: {
        id: airport.id,
        icao: airport.icao,
        code: airport.iata ?? airport.icao,
        city: airport.city ?? "",
        kind: airport.kind,
        size: airport.size,
      },
    })),
  };
}
