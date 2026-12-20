"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { AircraftDrawer } from "@/components/aircraft-drawer";
import { AirportDrawer } from "@/components/airport-drawer";
import { AltitudeLegend } from "@/components/altitude-legend";
import { MapControls } from "@/components/map-controls";
import { RadarSweep } from "@/components/radar-sweep";
import { SearchFilterHud } from "@/components/search-filter-hud";
import { StatusFooter } from "@/components/status-footer";
import { useI18n } from "@/hooks/use-i18n";
import { useAircraftRoute } from "@/hooks/use-aircraft-route";
import { useAircraftTrack } from "@/hooks/use-aircraft-track";
import { useAirports } from "@/hooks/use-airports";
import { useFlights } from "@/hooks/use-flights";
import { visibleAirports } from "@/lib/airports";
import { filterAircraft } from "@/lib/filters";
import { t as translate } from "@/lib/i18n";
import { withCurrentLeg } from "@/lib/route";
import { isSameSelectedAircraft, mergeSelectedAircraft } from "@/lib/selected-aircraft";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft } from "@/types/flight";

const RadarMap = dynamic(
  () => import("@/components/radar-map").then((mod) => mod.RadarMap),
  { ssr: false },
);

export function RadarApp() {
  const { locale, t } = useI18n();
  const viewport = useRadarStore((state) => state.viewport);
  const filters = useRadarStore((state) => state.filters);
  const paused = useRadarStore((state) => state.paused);
  const selectedHex = useRadarStore((state) => state.selectedHex);
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const airportDetailsOpen = useRadarStore((state) => state.airportDetailsOpen);
  const selectedAirport = useRadarStore((state) => state.selectedAirport);
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const flights = useFlights(viewport, filters.traffic === "military", paused);
  const airportsQuery = useAirports(viewport, airportFilter);
  const airports =
    airportFilter === "off" ? [] : visibleAirports(airportsQuery.data ?? [], viewport.zoom);

  const visible = useMemo(
    () => filterAircraft(flights.data?.aircraft ?? [], filters),
    [flights.data?.aircraft, filters],
  );
  const liveSelected = visible.find((item) => item.hex === selectedHex)
    ?? flights.data?.aircraft.find((item) => item.hex === selectedHex)
    ?? null;
  const [selected, setSelected] = useState<Aircraft | null>(null);
  const mergedSelected = selectedHex
    ? mergeSelectedAircraft(selected?.hex === selectedHex ? selected : null, liveSelected)
    : null;

  if (!isSameSelectedAircraft(mergedSelected, selected)) {
    setSelected(mergedSelected);
  }

  const routeQuery = useAircraftRoute(
    selected?.callsign ?? null,
    selected?.lat ?? null,
    selected?.lon ?? null,
  );
  const route = routeQuery.data?.route
    ? withCurrentLeg(routeQuery.data.route, selected?.lat ?? null, selected?.lon ?? null)
    : null;
  const trackQuery = useAircraftTrack(selectedHex);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translate(locale, "metaTitle");
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute("content", translate(locale, "metaDescription"));
  }, [locale]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#030712] text-slate-100">
      <a
        href="#radar-map"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-cyan-300 focus:px-3 focus:py-2 focus:text-slate-950"
      >
        {t("skipToMap")}
      </a>
      <RadarMap
        aircraft={visible}
        fetchedAt={flights.data?.fetchedAt ?? 0}
        route={route}
        track={trackQuery.data?.points ?? []}
        airports={airports}
      />
      <RadarSweep />
      <AltitudeLegend />
      <SearchFilterHud
        aircraft={flights.data?.aircraft ?? []}
        onRefresh={() => {
          void flights.refetch();
        }}
        refreshing={flights.isFetching}
      />
      <MapControls
        onCenter={(lat, lon) => {
          window.dispatchEvent(
            new CustomEvent("flai:center", { detail: { lat, lon } }),
          );
        }}
      />
      <AircraftDrawer aircraft={selected} open={detailsOpen} />
      <AirportDrawer airport={selectedAirport} open={airportDetailsOpen} />
      <StatusFooter
        count={visible.length}
        source={flights.data?.source ?? null}
        updatedAt={flights.data?.fetchedAt ?? null}
        error={flights.isError}
      />
    </div>
  );
}
