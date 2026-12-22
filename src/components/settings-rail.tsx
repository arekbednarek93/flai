"use client";

import { Settings } from "lucide-react";
import { SettingsPanel } from "@/components/settings-panel";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useEdgeRail } from "@/hooks/use-edge-rail";
import { useI18n } from "@/hooks/use-i18n";

interface SettingsRailProps {
  onRefresh: () => void;
  refreshing: boolean;
}

export function SettingsRail({ onRefresh, refreshing }: SettingsRailProps) {
  const { t } = useI18n();
  const panelOpen = usePanelPresence();
  const rail = useEdgeRail();

  return (
    <div
      className={`sp-settings-rail ${rail.open ? "is-open" : ""} ${
        panelOpen ? "max-lg:pointer-events-none max-lg:opacity-0 lg:right-[400px]" : ""
      }`}
      onMouseEnter={rail.onMouseEnter}
      onMouseLeave={rail.onMouseLeave}
    >
      <div id="radar-settings" className="sp-legend-rail-panel sp-facts-rail-panel" hidden={!rail.open}>
        <SettingsPanel onRefresh={onRefresh} refreshing={refreshing} />
      </div>
      <button
        type="button"
        className="sp-legend-rail-tab sp-facts-rail-tab"
        aria-expanded={rail.open}
        aria-controls="radar-settings"
        aria-label={t("settings")}
        onClick={rail.toggle}
      >
        <Settings aria-hidden="true" size={16} className={refreshing ? "animate-spin" : ""} />
      </button>
    </div>
  );
}
