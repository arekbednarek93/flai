"use client";

import { useEffect, useState } from "react";
import { drawerTransitionMs } from "@/lib/drawer-transition";
import { useRadarStore } from "@/store/radar-store";

export function useDrawerPresence(open: boolean) {
  const [present, setPresent] = useState(open);
  const [closing, setClosing] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPresent(true);
      setClosing(false);
    } else if (present) {
      setClosing(true);
    }
  }

  useEffect(() => {
    if (!closing) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      setPresent(false);
      setClosing(false);
    }, drawerTransitionMs(reduceMotion));

    return () => window.clearTimeout(timer);
  }, [closing]);

  return { present, closing };
}

export function usePanelPresence() {
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const airportDetailsOpen = useRadarStore((state) => state.airportDetailsOpen);
  const aircraft = useDrawerPresence(detailsOpen);
  const airport = useDrawerPresence(airportDetailsOpen);
  return aircraft.present || airport.present;
}
