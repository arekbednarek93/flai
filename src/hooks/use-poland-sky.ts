"use client";

import { useQuery } from "@tanstack/react-query";
import type { PolandSkyFacts } from "@/lib/poland-sky";

async function fetchPolandSky(signal: AbortSignal): Promise<PolandSkyFacts> {
  const response = await fetch("/api/sky-facts", { signal });
  if (!response.ok) {
    throw new Error("Failed to load Poland sky facts");
  }
  return (await response.json()) as PolandSkyFacts;
}

export function usePolandSky(enabled: boolean, paused: boolean) {
  return useQuery({
    queryKey: ["poland-sky"],
    queryFn: ({ signal }) => fetchPolandSky(signal),
    enabled,
    refetchInterval: paused ? false : 20000,
    refetchIntervalInBackground: false,
    staleTime: 15000,
    placeholderData: (previous) => previous,
    retry: 2,
  });
}
