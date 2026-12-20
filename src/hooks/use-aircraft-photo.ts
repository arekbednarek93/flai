"use client";

import { useQuery } from "@tanstack/react-query";
import type { PhotoResponse } from "@/types/flight";

async function fetchPhoto(hex: string, signal: AbortSignal): Promise<PhotoResponse> {
  const response = await fetch(`/api/aircraft/${encodeURIComponent(hex)}/photo`, {
    signal,
  });
  if (!response.ok) {
    return { photo: null };
  }
  return (await response.json()) as PhotoResponse;
}

export function useAircraftPhoto(hex: string | null) {
  return useQuery({
    queryKey: ["aircraft-photo", hex],
    queryFn: ({ signal }) => fetchPhoto(hex!, signal),
    enabled: Boolean(hex),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
