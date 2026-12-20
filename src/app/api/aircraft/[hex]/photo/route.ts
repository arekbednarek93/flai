import { TtlCache } from "@/lib/cache";
import { fetchJson } from "@/lib/upstream";
import type { PhotoResponse } from "@/types/flight";

const photoCache = new TtlCache<PhotoResponse>(24 * 60 * 60 * 1000);
const HEX_PATTERN = /^~?[0-9a-fA-F]{6}$/;

interface PlanespottersResponse {
  photos?: Array<{
    thumbnail_large?: { src?: string; size?: { width?: number; height?: number } };
    thumbnail?: { src?: string; size?: { width?: number; height?: number } };
    link?: string;
    photographer?: string;
  }>;
  error?: string;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ hex: string }> },
) {
  const { hex: rawHex } = await context.params;
  const hex = rawHex.trim();

  if (!HEX_PATTERN.test(hex)) {
    return Response.json({ error: "Invalid ICAO hex" }, { status: 400 });
  }

  const cached = photoCache.get(hex.toLowerCase());
  if (cached) {
    return Response.json(cached);
  }

  try {
    const payload = await fetchJson<PlanespottersResponse>(
      `https://api.planespotters.net/pub/photos/hex/${encodeURIComponent(hex)}`,
    );
    const first = payload.photos?.[0];
    const image = first?.thumbnail_large ?? first?.thumbnail;
    const photo =
      image?.src && first?.link && first.photographer
        ? {
            url: image.src,
            link: first.link,
            photographer: first.photographer,
            width: image.size?.width ?? 420,
            height: image.size?.height ?? 280,
          }
        : null;

    const response: PhotoResponse = { photo };
    photoCache.set(hex.toLowerCase(), response);
    return Response.json(response);
  } catch {
    return Response.json({ photo: null } satisfies PhotoResponse);
  }
}
