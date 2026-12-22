"use client";

import { useEffect, useState } from "react";
import { HOVER_CLOSE_DELAY_MS, HOVER_OPEN_DELAY_MS, useHoverDelay } from "@/hooks/use-hover-delay";

export function useEdgeRail() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hoverCapable, setHoverCapable] = useState(false);
  const { schedule, cancel } = useHoverDelay();

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncHover = () => setHoverCapable(media.matches);
    const closeFromMap = () => {
      cancel();
      setPinned(false);
      setOpen(false);
    };

    syncHover();
    media.addEventListener("change", syncHover);
    window.addEventListener("flai:map-interact", closeFromMap);
    return () => {
      media.removeEventListener("change", syncHover);
      window.removeEventListener("flai:map-interact", closeFromMap);
    };
  }, [cancel]);

  return {
    open,
    hoverCapable,
    onMouseEnter: () => {
      if (!hoverCapable) {
        return;
      }
      schedule(() => setOpen(true), HOVER_OPEN_DELAY_MS);
    },
    onMouseLeave: () => {
      cancel();
      if (hoverCapable && !pinned) {
        schedule(() => setOpen(false), HOVER_CLOSE_DELAY_MS);
      }
    },
    toggle: () => {
      cancel();
      if (open && pinned) {
        setPinned(false);
        setOpen(false);
        return;
      }
      setPinned(true);
      setOpen(true);
    },
  };
}
