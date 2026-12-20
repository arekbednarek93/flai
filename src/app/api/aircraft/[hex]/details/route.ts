import { TtlCache } from "@/lib/cache";
import { normalizeCallsign, routeFromAdsbdb } from "@/lib/route";
import { fetchJson } from "@/lib/upstream";
import type { AircraftDetails, AircraftDetailsResponse } from "@/types/flight";

const detailsCache = new TtlCache<AircraftDetailsResponse>(24 * 60 * 60 * 1000);
const HEX_PATTERN = /^~?[0-9a-fA-F]{6}$/;

interface AdsbdbAircraftPayload {
  response?: {
    aircraft?: {
      type?: string;
      icao_type?: string;
      manufacturer?: string;
      registration?: string;
      registered_owner?: string;
      registered_owner_country_iso_name?: string;
      registered_owner_country_name?: string;
    };
    flightroute?: Record<string, unknown>;
  };
}

function normalizeDetails(payload: AdsbdbAircraftPayload): AircraftDetails | null {
  const aircraft = payload.response?.aircraft;
  if (!aircraft) {
    return null;
  }
  return {
    registration: aircraft.registration?.trim() || null,
    typeCode: aircraft.icao_type?.trim() || null,
    typeName: aircraft.type?.trim() || null,
    manufacturer: aircraft.manufacturer?.trim() || null,
    operator: aircraft.registered_owner?.trim() || null,
    country: aircraft.registered_owner_country_name?.trim() || null,
    countryCode: aircraft.registered_owner_country_iso_name?.trim().toUpperCase() || null,
  };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ hex: string }> },
) {
  const { hex: rawHex } = await context.params;
  const hex = rawHex.trim();
  const callsign = normalizeCallsign(new URL(request.url).searchParams.get("callsign"));

  if (!HEX_PATTERN.test(hex)) {
    return Response.json({ error: "Invalid ICAO hex" }, { status: 400 });
  }

  const cacheKey = `${hex.toLowerCase()}:${callsign ?? ""}`;
  const cached = detailsCache.get(cacheKey);
  if (cached) {
    return Response.json(cached);
  }

  try {
    const query = callsign ? `?callsign=${encodeURIComponent(callsign)}` : "";
    const payload = await fetchJson<AdsbdbAircraftPayload>(
      `https://api.adsbdb.com/v0/aircraft/${encodeURIComponent(hex)}${query}`,
    );
    const response: AircraftDetailsResponse = {
      details: normalizeDetails(payload),
      route: routeFromAdsbdb(payload, null, null),
    };
    detailsCache.set(cacheKey, response);
    return Response.json(response);
  } catch {
    return Response.json({ details: null, route: null } satisfies AircraftDetailsResponse);
  }
}
