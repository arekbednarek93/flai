const USER_AGENT = "FLAI/0.1 (+https://github.com/flai)";

export class UpstreamError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "UpstreamError";
  }
}

export async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new UpstreamError(`Upstream ${response.status} for ${url}`, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof UpstreamError) {
      throw error;
    }
    throw new UpstreamError(`Upstream request failed for ${url}`, 502);
  } finally {
    clearTimeout(timer);
  }
}

export function openskyBbox(lat: number, lon: number, radiusNm: number) {
  const dLat = radiusNm / 60;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  const dLon = radiusNm / (60 * Math.max(0.2, Math.abs(cosLat)));
  return {
    lamin: Math.max(-90, lat - dLat),
    lamax: Math.min(90, lat + dLat),
    lomin: Math.max(-180, lon - dLon),
    lomax: Math.min(180, lon + dLon),
  };
}
