import { filterAirports, findAirportByCode, type AirportFilter } from "@/lib/airports";
import { getAirportCatalog } from "@/lib/airports-service";
import { clampViewportRadiusNm } from "@/lib/geo";

function parseNumber(value: string | null, fallback: number): number {
  if (value == null || value === "") {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseKind(value: string | null): AirportFilter {
  if (value === "civilian" || value === "military" || value === "off") {
    return value;
  }
  return "all";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = parseNumber(url.searchParams.get("lat"), 52.23);
  const lon = parseNumber(url.searchParams.get("lon"), 21.01);
  const radiusNm = clampViewportRadiusNm(parseNumber(url.searchParams.get("radius"), 80));
  const kind = parseKind(url.searchParams.get("kind"));
  const id = (url.searchParams.get("id") ?? "").trim().toUpperCase();

  if (id) {
    try {
      const airport = findAirportByCode(await getAirportCatalog(), id);
      if (!airport) {
        return Response.json({ error: "Airport not found" }, { status: 404 });
      }
      return Response.json(
        { airport, source: "ourairports" },
        { headers: { "Cache-Control": "no-store" } },
      );
    } catch {
      return Response.json({ error: "Airport data is temporarily unavailable" }, { status: 502 });
    }
  }

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return Response.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const airports = filterAirports(await getAirportCatalog(), lat, lon, radiusNm, kind);
    return Response.json(
      { airports, source: "ourairports" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Airport data is temporarily unavailable" }, { status: 502 });
  }
}
