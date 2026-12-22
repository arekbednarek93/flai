export interface ScheduleLeg {
  origin: string;
  destination: string;
  departure: string;
  arrival: string;
}

interface ScheduleRow {
  callsign?: string;
  source?: string;
  org?: string;
  dst?: string;
  dep?: string | null;
  arr?: string | null;
  weekdays?: Array<{ day?: string; dep?: string | null; arr?: string | null }>;
}

interface SchedulePayload {
  departures?: ScheduleRow[];
}

const SOURCE_RANK: Record<string, number> = {
  published: 3,
  both: 2,
  observed: 1,
};

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function airlineIcaoFromCallsign(callsign: string): string | null {
  const match = callsign.trim().toUpperCase().match(/^[A-Z]{3}/);
  return match?.[0] ?? null;
}

function readTime(value: string | null | undefined): string | null {
  return value && TIME_PATTERN.test(value) ? value : null;
}

function weekdayName(timeZone: string | null, now: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: timeZone || "UTC",
  }).format(now);
}

export function scheduleLegsFromPortrait(
  payload: SchedulePayload,
  callsign: string,
  origin: string,
  destination: string,
  timeZone: string | null,
  now = new Date(),
): ScheduleLeg | null {
  const wanted = callsign.trim().toUpperCase();
  const from = origin.trim().toUpperCase();
  const to = destination.trim().toUpperCase();
  const weekday = weekdayName(timeZone, now);
  const matches = (payload.departures ?? [])
    .filter(
      (row) =>
        row.callsign?.trim().toUpperCase() === wanted &&
        row.org?.trim().toUpperCase() === from &&
        row.dst?.trim().toUpperCase() === to,
    )
    .sort((left, right) => (SOURCE_RANK[right.source ?? ""] ?? 0) - (SOURCE_RANK[left.source ?? ""] ?? 0));

  const row = matches[0];
  if (!row) {
    return null;
  }

  const override = row.weekdays?.find((item) => item.day === weekday);
  const departure = readTime(override?.dep) ?? readTime(row.dep);
  const arrival = readTime(override?.arr) ?? readTime(row.arr);
  if (!departure || !arrival) {
    return null;
  }

  return { origin: from, destination: to, departure, arrival };
}

interface FlightSchedulePayload {
  callsign?: string;
  route?: string[] | null;
  legs?: Array<{
    org?: string;
    dst?: string;
    dep?: string | null;
    arr?: string | null;
    last?: string;
    weekdays?: Array<{ day?: string; dep?: string | null; arr?: string | null }>;
  }>;
}

export function scheduleFromFlightPortrait(
  payload: FlightSchedulePayload,
  timeZone: string | null,
  now = new Date(),
): ScheduleLeg | null {
  const routeOrigin = payload.route?.[0]?.trim().toUpperCase() ?? null;
  const routeDestination = payload.route?.at(-1)?.trim().toUpperCase() ?? null;
  const weekday = weekdayName(timeZone, now);
  const legs = [...(payload.legs ?? [])].sort((left, right) => (right.last ?? "").localeCompare(left.last ?? ""));
  const preferred =
    legs.find(
      (leg) =>
        leg.org?.trim().toUpperCase() === routeOrigin &&
        leg.dst?.trim().toUpperCase() === routeDestination &&
        readTime(leg.dep) &&
        readTime(leg.arr),
    ) ?? legs.find((leg) => readTime(leg.dep) && readTime(leg.arr));

  if (!preferred?.org || !preferred.dst) {
    return null;
  }

  const override = preferred.weekdays?.find((item) => item.day === weekday);
  const departure = readTime(override?.dep) ?? readTime(preferred.dep);
  const arrival = readTime(override?.arr) ?? readTime(preferred.arr);
  if (!departure || !arrival) {
    return null;
  }

  return {
    origin: preferred.org.trim().toUpperCase(),
    destination: preferred.dst.trim().toUpperCase(),
    departure,
    arrival,
  };
}

export function scheduleForAirports(
  legs: ScheduleLeg[] | null | undefined,
  origin: string | null | undefined,
  destination: string | null | undefined,
): ScheduleLeg | null {
  if (!legs || !origin || !destination) {
    return null;
  }
  const from = origin.trim().toUpperCase();
  const to = destination.trim().toUpperCase();
  return legs.find((leg) => leg.origin === from && leg.destination === to) ?? null;
}
