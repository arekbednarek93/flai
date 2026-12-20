"use client";

import { useQuery } from "@tanstack/react-query";
import type { TrackResponse } from "@/types/flight";

async function fetchTrack(hex: string, signal: AbortSignal): Promise<TrackResponse> {
  const response = await fetch(`/api/aircraft/${encodeURIComponent(hex)}/track`, {
    signal,
  });
  if (!response.ok) {
    return { points: [] };
  }
  return (await response.json()) as TrackResponse;
}

export function useAircraftTrack(hex: string | null) {
  return useQuery({
    queryKey: ["aircraft-track", hex],
    queryFn: ({ signal }) => fetchTrack(hex!, signal),
    enabled: Boolean(hex),
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}
