"use client";

import { useI18n } from "@/hooks/use-i18n";
import type { FlightRoute } from "@/types/flight";

interface RoutePeekProps {
  callsign: string;
  route: FlightRoute;
  onOpen: () => void;
}

export function RoutePeek({ callsign, route, onOpen }: RoutePeekProps) {
  const { t } = useI18n();
  const origin = route.origin.iata ?? route.origin.icao;
  const destination = route.destination.iata ?? route.destination.icao;

  return (
    <div className="sp-route-peek pointer-events-none absolute inset-x-0 bottom-[calc(11.8rem+var(--sp-safe-bottom))] z-20 flex justify-center px-3 lg:bottom-36">
      <button
        type="button"
        className="sp-panel pointer-events-auto flex max-w-full items-center gap-3 rounded-full px-3 py-2 text-left"
        onClick={onOpen}
      >
        <span className="truncate text-sm font-semibold tracking-wide text-white">{callsign}</span>
        <span className="text-xs tracking-[0.14em] text-emerald-300 uppercase">{origin}</span>
        <span className="text-cyan-300">→</span>
        <span className="text-xs tracking-[0.14em] text-sky-300 uppercase">{destination}</span>
        <span className="rounded-full border border-cyan-300/20 px-2 py-0.5 text-[11px] text-cyan-100">
          {t("reopenDetails")}
        </span>
      </button>
    </div>
  );
}
