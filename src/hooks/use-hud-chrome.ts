"use client";

import { useEffect, useState } from "react";
import { HOVER_CLOSE_DELAY_MS, HOVER_OPEN_DELAY_MS, useHoverDelay } from "@/hooks/use-hover-delay";

function canHoverExpand(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function useHudChrome(forceOpen: boolean) {
  const [collapsed, setCollapsed] = useState(true);
  const [hoverCapable, setHoverCapable] = useState(false);
  const { schedule, cancel } = useHoverDelay();

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncHover = () => setHoverCapable(media.matches);
    const collapseFromMap = () => {
      cancel();
      if (!forceOpen) {
        setCollapsed(true);
      }
    };

    syncHover();
    media.addEventListener("change", syncHover);
    window.addEventListener("flai:map-interact", collapseFromMap);
    return () => {
      media.removeEventListener("change", syncHover);
      window.removeEventListener("flai:map-interact", collapseFromMap);
    };
  }, [cancel, forceOpen]);

  return {
    collapsed: collapsed && !forceOpen,
    hoverCapable,
    expand: () => {
      cancel();
      setCollapsed(false);
    },
    expandOnHover: () => {
      if (!hoverCapable) {
        return;
      }
      schedule(() => setCollapsed(false), HOVER_OPEN_DELAY_MS);
    },
    collapseOnLeave: () => {
      cancel();
      if (hoverCapable && canHoverExpand() && !forceOpen) {
        schedule(() => setCollapsed(true), HOVER_CLOSE_DELAY_MS);
      }
    },
  };
}
