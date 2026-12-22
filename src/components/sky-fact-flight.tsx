"use client";

import { UnitValue } from "@/components/unit-value";
import { aircraftFactLabel } from "@/lib/poland-sky";
import type { Aircraft } from "@/types/flight";

interface SkyFactFlightProps {
  label: string;
  aircraft: Aircraft | null;
  value: string;
  openLabel: string;
  onOpenFlight: (aircraft: Aircraft) => void;
}

export function SkyFactFlight({
  label,
  aircraft,
  value,
  openLabel,
  onOpenFlight,
}: SkyFactFlightProps) {
  if (!aircraft) {
    return (
      <div className="sp-metric">
        <dt>{label}</dt>
        <dd>—</dd>
      </div>
    );
  }

  return (
    <div className="sp-metric">
      <dt>{label}</dt>
      <dd className="flex flex-col items-start gap-0.5">
        <button
          type="button"
          className="sp-fact-flight"
          onClick={() => onOpenFlight(aircraft)}
          aria-label={`${openLabel}: ${aircraftFactLabel(aircraft)}`}
        >
          {aircraftFactLabel(aircraft)}
        </button>
        <UnitValue>{value}</UnitValue>
      </dd>
    </div>
  );
}
