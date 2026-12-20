"use client";

import { useQuery } from "@tanstack/react-query";
import type { AircraftDetailsResponse } from "@/types/flight";

async function fetchDetails(
  hex: string,
  callsign: string | null,
  signal: AbortSignal,
): Promise<AircraftDetailsResponse> {
  const params = new URLSearchParams();
  if (callsign) {
    params.set("callsign", callsign);
  }
  const suffix = params.size > 0 ? `?${params.toString()}` : "";
  const response = await fetch(`/api/aircraft/${encodeURIComponent(hex)}/details${suffix}`, {
    signal,
  });
  if (!response.ok) {
    return { details: null, route: null };
  }
  return (await response.json()) as AircraftDetailsResponse;
}

export function useAircraftDetails(hex: string | null, callsign: string | null) {
  return useQuery({
    queryKey: ["aircraft-details", hex, callsign],
    queryFn: ({ signal }) => fetchDetails(hex!, callsign, signal),
    enabled: Boolean(hex),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
