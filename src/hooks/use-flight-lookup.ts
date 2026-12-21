"use client";

import { useQuery } from "@tanstack/react-query";
import type { FlightLookupResult } from "@/lib/flight-lookup-service";

async function fetchFlightLookup(query: string, signal: AbortSignal): Promise<FlightLookupResult> {
  const response = await fetch(`/api/flight?q=${encodeURIComponent(query)}`, { signal });
  if (!response.ok) {
    throw new Error("Failed to look up flight");
  }
  return (await response.json()) as FlightLookupResult;
}

export function useFlightLookup(query: string | null, paused: boolean) {
  return useQuery({
    queryKey: ["flight-lookup", query],
    queryFn: ({ signal }) => fetchFlightLookup(query!, signal),
    enabled: Boolean(query),
    refetchInterval: paused ? false : 8000,
    refetchIntervalInBackground: false,
    staleTime: 4000,
    retry: 1,
  });
}
