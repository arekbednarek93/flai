import { lookupFlight } from "@/lib/flight-lookup-service";
import { normalizeFlightQuery } from "@/lib/flight-query";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = normalizeFlightQuery(url.searchParams.get("q"));

  if (!query) {
    return Response.json({ error: "Invalid flight query" }, { status: 400 });
  }

  try {
    const payload = await lookupFlight(query);
    return Response.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "Live flight lookup is temporarily unavailable" },
      { status: 502 },
    );
  }
}
