import { TtlCache } from "@/lib/cache";
import { normalizeOpenSkyTrack } from "@/lib/track";
import { fetchJson } from "@/lib/upstream";
import type { TrackResponse } from "@/types/flight";

const trackCache = new TtlCache<TrackResponse>(20_000);
const HEX_PATTERN = /^~?[0-9a-fA-F]{6}$/;

interface OpenSkyTrackPayload {
  path?: unknown;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ hex: string }> },
) {
  const { hex: rawHex } = await context.params;
  const hex = rawHex.trim().toLowerCase();

  if (!HEX_PATTERN.test(hex)) {
    return Response.json({ error: "Invalid ICAO hex" }, { status: 400 });
  }

  const cached = trackCache.get(hex);
  if (cached) {
    return Response.json(cached);
  }

  try {
    const payload = await fetchJson<OpenSkyTrackPayload>(
      `https://opensky-network.org/api/tracks/all?icao24=${encodeURIComponent(hex)}&time=0`,
    );
    const response: TrackResponse = { points: normalizeOpenSkyTrack(payload.path) };
    trackCache.set(hex, response);
    return Response.json(response);
  } catch {
    const stale = trackCache.getStale(hex, 5 * 60_000);
    return Response.json(stale ?? ({ points: [] } satisfies TrackResponse));
  }
}
