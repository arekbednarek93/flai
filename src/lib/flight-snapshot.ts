import type { FlightsResponse } from "@/types/flight";

export function pickFlightSnapshot(
  near: FlightsResponse | undefined,
  wide: FlightsResponse | undefined,
  wideReady: boolean,
): FlightsResponse | undefined {
  if (wideReady && wide) {
    return wide;
  }
  return near ?? wide;
}
