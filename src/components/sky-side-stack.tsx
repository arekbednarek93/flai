"use client";

import { CreatorCredit } from "@/components/creator-credit";
import { SkyFactsPanel } from "@/components/sky-facts-panel";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import type { Aircraft } from "@/types/flight";

interface SkySideStackProps {
  onOpenFlight: (aircraft: Aircraft) => void;
}

export function SkySideStack({ onOpenFlight }: SkySideStackProps) {
  const panelOpen = usePanelPresence();

  return (
    <div
      className={`sp-sky-stack absolute right-[max(0.5rem,var(--sp-safe-right))] bottom-[calc(3.8rem+var(--sp-safe-bottom))] z-10 flex w-[min(19.5rem,calc(100%-4.75rem))] flex-col items-stretch gap-2 lg:right-4 lg:bottom-16 lg:w-[min(22rem,calc(100%-1rem))] ${
        panelOpen ? "max-lg:hidden lg:right-[400px]" : ""
      }`}
    >
      <SkyFactsPanel onOpenFlight={onOpenFlight} />
      <CreatorCredit />
    </div>
  );
}
