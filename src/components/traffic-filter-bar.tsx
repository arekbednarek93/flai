"use client";

import { useI18n } from "@/hooks/use-i18n";
import { layerEnabled } from "@/lib/filters";
import { useRadarStore } from "@/store/radar-store";
import type { TrafficKind, TrafficLayer } from "@/types/flight";

const KIND_OPTIONS: Array<{
  id: TrafficKind;
  key: "trafficKindAll" | "trafficMilitary" | "trafficHelicopter" | "trafficCargo";
}> = [
  { id: "all", key: "trafficKindAll" },
  { id: "military", key: "trafficMilitary" },
  { id: "helicopter", key: "trafficHelicopter" },
  { id: "cargo", key: "trafficCargo" },
];

const LAYER_OPTIONS: Array<{
  id: TrafficLayer;
  key: "trafficAirborne" | "trafficGround" | "trafficEmergency";
}> = [
  { id: "airborne", key: "trafficAirborne" },
  { id: "ground", key: "trafficGround" },
  { id: "emergency", key: "trafficEmergency" },
];

export function TrafficFilterBar() {
  const { t } = useI18n();
  const filters = useRadarStore((state) => state.filters);
  const setTrafficKind = useRadarStore((state) => state.setTrafficKind);
  const setTrafficLayer = useRadarStore((state) => state.setTrafficLayer);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1.5">
        <p className="px-0.5 text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("trafficKind")}</p>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t("trafficKind")}
        >
          {KIND_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filters.kind === option.id}
              className="sp-chip"
              onClick={() => setTrafficKind(option.id)}
            >
              {t(option.key)}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="px-0.5 text-[10px] tracking-[0.16em] text-slate-400 uppercase">{t("trafficLayers")}</p>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t("trafficLayers")}
        >
          {LAYER_OPTIONS.map((option) => {
            const pressed = layerEnabled(filters, option.id);
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={pressed}
                className={`sp-chip ${option.id === "emergency" ? "sp-chip-alert" : ""}`}
                onClick={() => setTrafficLayer(option.id, !pressed)}
              >
                {t(option.key)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
