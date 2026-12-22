"use client";

import { useQuery } from "@tanstack/react-query";
import { pickFlightSnapshot } from "@/lib/flight-snapshot";
import { MAX_POINT_RADIUS_NM, quantizeViewport } from "@/lib/geo";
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

export function useFlights(
  viewport: MapViewport,
  military: boolean,
  paused: boolean,
  enabled: boolean,
) {
  const queryViewport = quantizeViewport(viewport);
  const needsWide = !military && queryViewport.radiusNm > MAX_POINT_RADIUS_NM;
  const nearViewport = {
    ...queryViewport,
    radiusNm: Math.min(queryViewport.radiusNm, MAX_POINT_RADIUS_NM),
  };
  const refreshMs = paused || !enabled ? false : 5000;

  const near = useQuery({
    queryKey: ["flights", nearViewport.lat, nearViewport.lon, nearViewport.radiusNm, military],
    queryFn: ({ signal }) => fetchFlights(nearViewport, military, signal),
    enabled,
    refetchInterval: refreshMs,
    refetchIntervalInBackground: false,
    placeholderData: (previous) => previous,
    staleTime: 4000,
    retry: 1,
  });

  const wide = useQuery({
    queryKey: [
      "flights",
      queryViewport.lat,
      queryViewport.lon,
      queryViewport.radiusNm,
      military,
    ],
    queryFn: ({ signal }) => fetchFlights(queryViewport, military, signal),
    enabled: enabled && needsWide && near.isFetched,
    refetchInterval: needsWide ? refreshMs : false,
    refetchIntervalInBackground: false,
    placeholderData: (previous) => previous,
    staleTime: 4000,
    retry: 1,
  });

  const data = needsWide
    ? pickFlightSnapshot(near.data, wide.data, Boolean(wide.data) && !wide.isPlaceholderData)
    : near.data;

  return {
    data,
    isFetching: near.isFetching || wide.isFetching,
    refetch: async () => {
      await near.refetch();
      if (needsWide) {
        await wide.refetch();
      }
    },
  };
}
