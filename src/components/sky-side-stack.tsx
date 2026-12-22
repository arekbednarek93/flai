"use client";

import { Sparkles } from "lucide-react";
import { SkyFactsPanel } from "@/components/sky-facts-panel";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useEdgeRail } from "@/hooks/use-edge-rail";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft } from "@/types/flight";

interface SkySideStackProps {
  onOpenFlight: (aircraft: Aircraft) => void;
}

export function SkySideStack({ onOpenFlight }: SkySideStackProps) {
  const { t } = useI18n();
  const panelOpen = usePanelPresence();
  const enabled = useRadarStore((state) => state.skyFactsEnabled);
  const rail = useEdgeRail();

  return (
    <div
      className={`sp-facts-rail ${rail.open ? "is-open" : ""} ${
        panelOpen ? "max-lg:pointer-events-none max-lg:opacity-0 lg:right-[400px]" : ""
      }`}
    >
      {enabled ? (
        <div
          className="sp-facts-rail-body"
          onMouseEnter={rail.onMouseEnter}
          onMouseLeave={rail.onMouseLeave}
        >
          <div id="sky-facts-rail" className="sp-legend-rail-panel sp-facts-rail-panel" hidden={!rail.open}>
            <SkyFactsPanel onOpenFlight={onOpenFlight} />
          </div>
          <button
            type="button"
            className="sp-legend-rail-tab sp-facts-rail-tab"
            aria-expanded={rail.open}
            aria-controls="sky-facts-rail"
            aria-label={t("skyFacts")}
            onClick={rail.toggle}
          >
            <Sparkles aria-hidden="true" size={16} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
