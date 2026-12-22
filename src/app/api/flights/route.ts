import { clampViewportRadiusNm } from "@/lib/geo";
import { getViewportFlights } from "@/lib/flight-viewport-service";

function parseNumber(value: string | null, fallback: number): number {
  if (value == null || value === "") {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = parseNumber(url.searchParams.get("lat"), 52.23);
  const lon = parseNumber(url.searchParams.get("lon"), 21.01);
  const radiusNm = clampViewportRadiusNm(parseNumber(url.searchParams.get("radius"), 80));
  const military = url.searchParams.get("military") === "1";

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return Response.json({ error: "Invalid coordinates" }, { status: 400 });
  }

  try {
    const payload = await getViewportFlights({ lat, lon, radiusNm, military });
    return Response.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const status =
      typeof error === "object" && error && "status" in error
        ? Number((error as { status: number }).status) || 502
        : 502;
    return Response.json(
      { error: "Live flight data is temporarily unavailable" },
      { status },
    );
  }
}
