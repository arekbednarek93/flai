"use client";

import { useQuery } from "@tanstack/react-query";
import type { RouteResponse } from "@/types/flight";

async function fetchRoute(
  callsign: string,
  lat: number,
  lon: number,
  signal: AbortSignal,
): Promise<RouteResponse> {
  const params = new URLSearchParams({ callsign });
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    params.set("lat", lat.toFixed(3));
    params.set("lon", lon.toFixed(3));
  }
  const response = await fetch(`/api/route?${params.toString()}`, { signal });
  if (!response.ok) {
    return { route: null };
  }
  return (await response.json()) as RouteResponse;
}

export function useAircraftRoute(
  callsign: string | null,
  lat: number | null,
  lon: number | null,
) {
  return useQuery({
    queryKey: ["aircraft-route", callsign],
    queryFn: ({ signal }) => fetchRoute(callsign!, lat!, lon!, signal),
    enabled: Boolean(callsign),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
