import { getPolandSkyFacts } from "@/lib/poland-sky-service";

export async function GET() {
  try {
    const facts = await getPolandSkyFacts();
    return Response.json(facts, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const status =
      typeof error === "object" && error && "status" in error
        ? Number((error as { status: number }).status) || 502
        : 502;
    return Response.json(
      { error: "Poland traffic data is temporarily unavailable" },
      { status },
    );
  }
}
