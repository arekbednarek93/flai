"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AircraftDrawer } from "@/components/aircraft-drawer";
import { AirportDrawer } from "@/components/airport-drawer";
import { AltitudeLegend } from "@/components/altitude-legend";
import { MapControls } from "@/components/map-controls";
import { RadarSweep } from "@/components/radar-sweep";
import { RoutePeek } from "@/components/route-peek";
import { SearchFilterHud } from "@/components/search-filter-hud";
import { StatusFooter } from "@/components/status-footer";
import { useI18n } from "@/hooks/use-i18n";
import { useAircraftRoute } from "@/hooks/use-aircraft-route";
import { useAircraftTrack } from "@/hooks/use-aircraft-track";
import { useAirports } from "@/hooks/use-airports";
import { useFlightLookup } from "@/hooks/use-flight-lookup";
import { useFlights } from "@/hooks/use-flights";
import { visibleAirports } from "@/lib/airports";
import { filterAircraft } from "@/lib/filters";
import { normalizeFlightQuery } from "@/lib/flight-query";
import { t as translate } from "@/lib/i18n";
import { readFlightSearchParam, readMyFlight, writeFlightSearchParam } from "@/lib/my-flight";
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
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const airportDetailsOpen = useRadarStore((state) => state.airportDetailsOpen);
  const selectedAirport = useRadarStore((state) => state.selectedAirport);
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const flights = useFlights(viewport, filters.kind === "military", paused);
  const airportsQuery = useAirports(viewport, airportFilter);
  const airports =
    airportFilter === "off" ? [] : visibleAirports(airportsQuery.data ?? [], viewport.zoom);

  const visible = useMemo(
    () => filterAircraft(flights.data?.aircraft ?? [], filters),
    [flights.data?.aircraft, filters],
  );
  const urlFlight = normalizeFlightQuery(
    useSyncExternalStore(
      () => () => {},
      readFlightSearchParam,
      () => null,
    ),
  );
  const [manualFlight, setManualFlight] = useState<string | null | undefined>(undefined);
  const trackedFlight = manualFlight === undefined ? urlFlight : manualFlight;
  const [invalidQuery, setInvalidQuery] = useState(false);
  const myFlight = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("flai:my-flight", onStoreChange);
      return () => window.removeEventListener("flai:my-flight", onStoreChange);
    },
    readMyFlight,
    () => null,
  );
  const lookup = useFlightLookup(trackedFlight, paused);
  const findError =
    invalidQuery ||
    (trackedFlight && (lookup.isError || (lookup.isFetched && !lookup.data?.aircraft)))
      ? t("flightNotFound")
      : null;
  const centeredHexRef = useRef<string | null>(null);
  const [lockedHex, setLockedHex] = useState<string | null>(null);
  const trackedHex = lookup.data?.aircraft?.hex ?? null;
  const liveSelected = visible.find((item) => item.hex === selectedHex)
    ?? flights.data?.aircraft.find((item) => item.hex === selectedHex)
    ?? (lookup.data?.aircraft?.hex === selectedHex ? lookup.data.aircraft : null)
    ?? null;
  const [selected, setSelected] = useState<Aircraft | null>(null);
  const mergedSelected = selectedHex
    ? mergeSelectedAircraft(selected?.hex === selectedHex ? selected : null, liveSelected)
    : null;

  if (!isSameSelectedAircraft(mergedSelected, selected)) {
    setSelected(mergedSelected);
  }

  const mapAircraft = useMemo(() => {
    if (!selected || visible.some((item) => item.hex === selected.hex)) {
      return visible;
    }
    return [...visible, selected];
  }, [selected, visible]);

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

  if (trackedFlight && trackedHex && selectedHex === trackedHex && lockedHex !== trackedHex) {
    setLockedHex(trackedHex);
  }

  if (trackedFlight && lockedHex && selectedHex && selectedHex !== lockedHex) {
    setLockedHex(null);
    setManualFlight(null);
  }

  useEffect(() => {
    if (manualFlight === undefined) {
      return;
    }
    writeFlightSearchParam(manualFlight);
  }, [manualFlight]);

  useEffect(() => {
    const aircraft = lookup.data?.aircraft;
    if (!trackedFlight || !aircraft) {
      return;
    }
    if (selectedHex !== aircraft.hex) {
      selectAircraft(aircraft.hex);
    }
    if (centeredHexRef.current !== aircraft.hex) {
      centeredHexRef.current = aircraft.hex;
      window.dispatchEvent(
        new CustomEvent("flai:center", { detail: { lat: aircraft.lat, lon: aircraft.lon } }),
      );
    }
  }, [lookup.data?.aircraft, selectAircraft, selectedHex, trackedFlight]);

  const findFlight = (rawQuery: string) => {
    const query = normalizeFlightQuery(rawQuery);
    if (!query) {
      setInvalidQuery(true);
      return;
    }
    setInvalidQuery(false);
    centeredHexRef.current = null;
    setLockedHex(null);
    setManualFlight(query);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#030712] text-slate-100">
      <a
        href="#radar-map"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-cyan-300 focus:px-3 focus:py-2 focus:text-slate-950"
      >
        {t("skipToMap")}
      </a>
      <RadarMap
        aircraft={mapAircraft}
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
        onFindFlight={findFlight}
        findingFlight={Boolean(trackedFlight) && lookup.isFetching && !lookup.data?.aircraft}
        findError={findError}
        myFlight={myFlight}
        onOpenMyFlight={() => {
          if (myFlight) {
            findFlight(myFlight);
          }
        }}
      />
      <MapControls
        onCenter={(lat, lon) => {
          window.dispatchEvent(
            new CustomEvent("flai:center", { detail: { lat, lon } }),
          );
        }}
      />
      {selected && route && !detailsOpen ? (
        <RoutePeek
          callsign={selected.callsign ?? selected.hex.toUpperCase()}
          route={route}
          onOpen={() => selectAircraft(selected.hex)}
        />
      ) : null}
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
