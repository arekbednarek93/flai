"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { useRadarStore } from "@/store/radar-store";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: true,
          },
        },
      }),
  );

  useEffect(() => {
    const previous = window.localStorage.getItem("skypulse-preferences");
    if (previous && !window.localStorage.getItem("flai-preferences")) {
      window.localStorage.setItem("flai-preferences", previous);
    }
    void useRadarStore.persist.rehydrate();
  }, []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
