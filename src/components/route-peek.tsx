"use client";

import { useI18n } from "@/hooks/use-i18n";
import { scheduleForAirports } from "@/lib/flight-schedule";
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
  const schedule = scheduleForAirports(route.schedule, origin, destination);

  return (
    <div className="sp-route-peek pointer-events-none absolute inset-x-0 bottom-[calc(8.9rem+var(--sp-safe-bottom))] z-20 flex justify-center px-3 max-lg:pl-16 lg:bottom-8">
      <button
        type="button"
        className="sp-panel pointer-events-auto flex max-w-[min(38rem,calc(100%-0.5rem))] flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-[1.35rem] px-4 py-3.5 text-left sm:flex-nowrap sm:gap-4 sm:px-5 sm:py-4"
        onClick={onOpen}
      >
        <span className="text-base font-semibold tracking-wide text-white sm:text-lg">{callsign}</span>
        <span className="text-sm tracking-[0.12em] text-emerald-300 uppercase sm:text-base">
          {origin}
          {schedule ? ` ${schedule.departure}` : ""}
        </span>
        <span className="text-lg text-cyan-300">→</span>
        <span className="text-sm tracking-[0.12em] text-sky-300 uppercase sm:text-base">
          {destination}
          {schedule ? ` ${schedule.arrival}` : ""}
        </span>
        <span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1.5 text-sm font-semibold text-cyan-50">
          {t("reopenDetails")}
        </span>
      </button>
    </div>
  );
}
