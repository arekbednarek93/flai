import {
  classifyIcon,
  isEmergencySquawk,
  isMilitaryFlags,
  normalizeSquawk,
  readAltitude,
} from "@/lib/classify";
import type { Aircraft, RawAdsbAircraft, RawAdsbResponse } from "@/types/flight";

function trimOrNull(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function finiteOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function normalizeAircraft(raw: RawAdsbAircraft): Aircraft | null {
  const hex = raw.hex?.trim().toLowerCase();
  const lat = finiteOrNull(raw.lat);
  const lon = finiteOrNull(raw.lon);
  if (!hex || lat == null || lon == null) {
    return null;
  }

  const { altBaroFt, onGround } = readAltitude(raw);
  const squawk = normalizeSquawk(raw.squawk);
  const military = isMilitaryFlags(raw.dbFlags);
  const typeCode = trimOrNull(raw.t);
  const description = trimOrNull(raw.desc);
  const category = trimOrNull(raw.category ?? undefined);
  const emergency = isEmergencySquawk(squawk);

  return {
    hex,
    callsign: trimOrNull(raw.flight),
    registration: trimOrNull(raw.r),
    typeCode,
    description,
    operator: trimOrNull(raw.ownOp),
    lat,
    lon,
    altBaroFt,
    altGeomFt: finiteOrNull(raw.alt_geom),
    onGround,
    groundSpeedKt: finiteOrNull(raw.gs),
    trackDeg: finiteOrNull(raw.track) ?? finiteOrNull(raw.true_heading),
    navHeadingDeg: finiteOrNull(raw.nav_heading),
    verticalRateFpm: finiteOrNull(raw.baro_rate) ?? finiteOrNull(raw.geom_rate),
    squawk,
    category,
    seenSec: finiteOrNull(raw.seen),
    seenPosSec: finiteOrNull(raw.seen_pos),
    military,
    icon: classifyIcon({ typeCode, category, description, military }),
    emergency,
    indicatedAirspeedKt: finiteOrNull(raw.ias),
    trueAirspeedKt: finiteOrNull(raw.tas),
    mach: finiteOrNull(raw.mach),
    headingDeg: finiteOrNull(raw.true_heading) ?? finiteOrNull(raw.mag_heading),
    windDirectionDeg: finiteOrNull(raw.wd),
    windSpeedKt: finiteOrNull(raw.ws),
    outsideAirTempC: finiteOrNull(raw.oat),
    selectedAltitudeFt: finiteOrNull(raw.nav_altitude_mcp),
    selectedAltitudeFmsFt: finiteOrNull(raw.nav_altitude_fms),
    rollDeg: finiteOrNull(raw.roll),
    trackRateDeg: finiteOrNull(raw.track_rate),
    navQnhHpa: finiteOrNull(raw.nav_qnh),
    navModes: Array.isArray(raw.nav_modes)
      ? raw.nav_modes.filter((mode): mode is string => typeof mode === "string" && mode.length > 0)
      : null,
    totalAirTempC: finiteOrNull(raw.tat),
    geomRateFpm: finiteOrNull(raw.geom_rate),
    magHeadingDeg: finiteOrNull(raw.mag_heading),
    nic: finiteOrNull(raw.nic),
    nacP: finiteOrNull(raw.nac_p),
    sil: finiteOrNull(raw.sil),
    rssi: finiteOrNull(raw.rssi),
    positionSource: trimOrNull(raw.type ?? undefined),
  };
}

export function extractRawAircraft(payload: RawAdsbResponse): RawAdsbAircraft[] {
  if (Array.isArray(payload.ac)) {
    return payload.ac;
  }
  if (Array.isArray(payload.aircraft)) {
    return payload.aircraft;
  }
  return [];
}

export function normalizeAdsbResponse(payload: RawAdsbResponse): Aircraft[] {
  const seen = new Set<string>();
  const aircraft: Aircraft[] = [];

  for (const raw of extractRawAircraft(payload)) {
    const normalized = normalizeAircraft(raw);
    if (!normalized || seen.has(normalized.hex)) {
      continue;
    }
    seen.add(normalized.hex);
    aircraft.push(normalized);
  }

  return aircraft;
}

export function normalizeTimestampMs(now: number | undefined): number {
  if (typeof now !== "number" || !Number.isFinite(now)) {
    return Date.now();
  }
  return now < 1e12 ? Math.round(now * 1000) : Math.round(now);
}

type OpenSkyState = [
  string,
  string | null,
  string | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  boolean,
  number | null,
  number | null,
  number | null,
  unknown,
  number | null,
  string | null,
  boolean,
  number,
];

export function normalizeOpenSkyStates(states: unknown): Aircraft[] {
  if (!Array.isArray(states)) {
    return [];
  }

  const aircraft: Aircraft[] = [];
  for (const row of states) {
    if (!Array.isArray(row) || row.length < 11) {
      continue;
    }
    const state = row as OpenSkyState;
    const hex = state[0]?.trim().toLowerCase();
    const lon = finiteOrNull(state[5]);
    const lat = finiteOrNull(state[6]);
    if (!hex || lat == null || lon == null) {
      continue;
    }

    const onGround = Boolean(state[8]);
    const baroMeters = finiteOrNull(state[7]);
    const geoMeters = finiteOrNull(state[13]);
    const velocityMs = finiteOrNull(state[9]);
    const verticalMs = finiteOrNull(state[11]);
    const squawk = normalizeSquawk(state[14]);
    const typeCode = null;
    const category = null;
    const description = null;
    const military = false;

    aircraft.push({
      hex,
      callsign: trimOrNull(state[1] ?? undefined),
      registration: null,
      typeCode,
      description,
      operator: trimOrNull(state[2] ?? undefined),
      lat,
      lon,
      altBaroFt: onGround ? 0 : baroMeters == null ? null : baroMeters * 3.28084,
      altGeomFt: geoMeters == null ? null : geoMeters * 3.28084,
      onGround,
      groundSpeedKt: velocityMs == null ? null : velocityMs * 1.94384,
      trackDeg: finiteOrNull(state[10]),
      navHeadingDeg: null,
      verticalRateFpm: verticalMs == null ? null : verticalMs * 196.850394,
      squawk,
      category,
      seenSec: null,
      seenPosSec: null,
      military,
      icon: classifyIcon({ typeCode, category, description, military }),
      emergency: isEmergencySquawk(squawk),
    });
  }

  return aircraft;
}
