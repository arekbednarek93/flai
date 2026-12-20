"use client";

import { useQuery } from "@tanstack/react-query";
import { quantizeViewport } from "@/lib/geo";
import type { FlightsResponse, MapViewport } from "@/types/flight";

async function fetchFlights(
  viewport: MapViewport,
  military: boolean,
  signal: AbortSignal,
): Promise<FlightsResponse> {
  const params = new URLSearchParams({
    lat: viewport.lat.toFixed(4),
    lon: viewport.lon.toFixed(4),
    radius: String(viewport.radiusNm),
  });
  if (military) {
    params.set("military", "1");
  }

  const response = await fetch(`/api/flights?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error("Failed to load flights");
  }
  return (await response.json()) as FlightsResponse;
}

export function useFlights(viewport: MapViewport, military: boolean, paused: boolean) {
  const queryViewport = quantizeViewport(viewport);

  return useQuery({
    queryKey: [
      "flights",
      queryViewport.lat,
      queryViewport.lon,
      queryViewport.radiusNm,
      military,
    ],
    queryFn: ({ signal }) => fetchFlights(queryViewport, military, signal),
    refetchInterval: paused ? false : 5000,
    refetchIntervalInBackground: false,
    placeholderData: (previous) => previous,
    staleTime: 4000,
    retry: 1,
  });
}
