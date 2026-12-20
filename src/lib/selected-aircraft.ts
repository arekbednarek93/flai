import type { Aircraft } from "@/types/flight";

export function mergeSelectedAircraft(
  previous: Aircraft | null,
  next: Aircraft | null,
): Aircraft | null {
  if (!next) {
    return previous;
  }
  if (!previous || previous.hex !== next.hex) {
    return next;
  }

  const sparse = next.registration == null && next.typeCode == null;
  return {
    ...previous,
    ...next,
    callsign: next.callsign ?? previous.callsign,
    registration: next.registration ?? previous.registration,
    typeCode: next.typeCode ?? previous.typeCode,
    description: next.description ?? previous.description,
    operator: sparse ? previous.operator ?? next.operator : next.operator ?? previous.operator,
    icon: next.typeCode ? next.icon : previous.icon,
  };
}

export function isSameSelectedAircraft(
  left: Aircraft | null,
  right: Aircraft | null,
): boolean {
  if (left === right) {
    return true;
  }
  if (!left || !right) {
    return false;
  }
  return JSON.stringify(left) === JSON.stringify(right);
}
