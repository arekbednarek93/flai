import { TtlCache } from "@/lib/cache";
import {
  flightLookupCandidates,
  looksLikeRegistration,
  normalizeFlightQuery,
} from "@/lib/flight-query";
import { normalizeAdsbResponse } from "@/lib/normalize";
import { lookupFlightSchedule } from "@/lib/flight-schedule-service";
import type { ScheduleLeg } from "@/lib/flight-schedule";
import { fetchJson } from "@/lib/upstream";
import type { Aircraft, DataSourceId, RawAdsbResponse } from "@/types/flight";

export interface FlightLookupResult {
  query: string;
  aircraft: Aircraft | null;
  source: DataSourceId | null;
  resolvedCallsign: string | null;
  schedule: ScheduleLeg | null;
}

const lookupCache = new TtlCache<FlightLookupResult>(8000);

function pickAircraft(aircraft: Aircraft[], query: string): Aircraft | null {
  const needle = query.replace(/-/g, "");
  return (
    aircraft.find((item) => item.callsign?.replace(/\s+/g, "") === needle) ??
    aircraft.find((item) => item.registration?.replace(/-/g, "") === needle) ??
    aircraft[0] ??
    null
  );
}

async function fetchFromSources(
  urls: Array<{ source: DataSourceId; url: string }>,
  query: string,
): Promise<{ aircraft: Aircraft; source: DataSourceId } | null> {
  for (const entry of urls) {
    try {
      const payload = await fetchJson<RawAdsbResponse>(entry.url);
      const aircraft = pickAircraft(normalizeAdsbResponse(payload), query);
      if (aircraft) {
        return { aircraft, source: entry.source };
      }
    } catch {
      continue;
    }
  }
  return null;
}

async function lookupCallsign(callsign: string) {
  const encoded = encodeURIComponent(callsign);
  return fetchFromSources(
    [
      { source: "adsb.lol", url: `https://api.adsb.lol/v2/callsign/${encoded}` },
      { source: "adsb.fi", url: `https://opendata.adsb.fi/api/v2/callsign/${encoded}` },
    ],
    callsign,
  );
}

async function lookupRegistration(registration: string) {
  const encoded = encodeURIComponent(registration);
  return fetchFromSources(
    [
      { source: "adsb.fi", url: `https://opendata.adsb.fi/api/v2/registration/${encoded}` },
      { source: "adsb.lol", url: `https://api.adsb.lol/v2/registration/${encoded}` },
    ],
    registration,
  );
}

async function readRouteHint(query: string) {
  try {
    const payload = await fetchJson<{
      response?: {
        flightroute?: {
          callsign?: string;
          callsign_iata?: string;
          airline?: { icao?: string };
        };
      };
    }>(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(query)}`);
    const route = payload.response?.flightroute;
    if (!route) {
      return null;
    }
    return {
      callsign: route.callsign ?? null,
      callsignIata: route.callsign_iata ?? null,
      airlineIcao: route.airline?.icao ?? null,
    };
  } catch {
    return null;
  }
}

export async function lookupFlight(rawQuery: string): Promise<FlightLookupResult> {
  const query = normalizeFlightQuery(rawQuery);
  if (!query) {
    return { query: rawQuery, aircraft: null, source: null, resolvedCallsign: null, schedule: null };
  }

  const cached = lookupCache.get(query);
  if (cached) {
    return cached;
  }

  const normalized = query.replace(/-/g, "");
  const schedulePromise = (async () => {
    const direct = await lookupFlightSchedule([normalized]);
    if (direct) {
      return direct;
    }
    const hint = await readRouteHint(query);
    return lookupFlightSchedule(flightLookupCandidates(query, hint));
  })();
  let match = await lookupCallsign(normalized);
  if (!match) {
    const route = await readRouteHint(query);
    for (const candidate of flightLookupCandidates(query, route)) {
      if (candidate === query.replace(/-/g, "")) {
        continue;
      }
      match = await lookupCallsign(candidate);
      if (match) {
        break;
      }
    }
  }

  if (!match && looksLikeRegistration(query)) {
    match = await lookupRegistration(query);
  }

  const result: FlightLookupResult = {
    query,
    aircraft: match?.aircraft ?? null,
    source: match?.source ?? null,
    resolvedCallsign: match?.aircraft.callsign ?? null,
    schedule: match ? null : await schedulePromise,
  };
  lookupCache.set(query, result);
  return result;
}
