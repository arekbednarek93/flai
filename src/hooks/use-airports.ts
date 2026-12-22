"use client";

import { useQuery } from "@tanstack/react-query";
import type { AirportFilter, MapAirport } from "@/lib/airports";
import { quantizeViewport } from "@/lib/geo";
import type { MapViewport } from "@/types/flight";

async function fetchAirports(
  viewport: MapViewport,
  kind: AirportFilter,
  signal: AbortSignal,
): Promise<MapAirport[]> {
  const params = new URLSearchParams({
    lat: viewport.lat.toFixed(4),
    lon: viewport.lon.toFixed(4),
    radius: String(viewport.radiusNm),
    kind,
  });
  const response = await fetch(`/api/airports?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error("Failed to load airports");
  }
  const payload = (await response.json()) as { airports?: MapAirport[] };
  return payload.airports ?? [];
}

export function useAirports(viewport: MapViewport, kind: AirportFilter, enabled: boolean) {
  const queryViewport = quantizeViewport(viewport);

  return useQuery({
    queryKey: [
      "airports",
      queryViewport.lat,
      queryViewport.lon,
      queryViewport.radiusNm,
      kind,
    ],
    queryFn: ({ signal }) => fetchAirports(queryViewport, kind, signal),
    enabled: enabled && kind !== "off",
    staleTime: 60 * 60 * 1000,
    placeholderData: (previous) => previous,
    retry: 1,
  });
}
