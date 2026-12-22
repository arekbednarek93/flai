"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AircraftDrawer } from "@/components/aircraft-drawer";
import { AirportDrawer } from "@/components/airport-drawer";
import { MapLegends } from "@/components/map-legends";
import { MapControls } from "@/components/map-controls";
import { RadarSweep } from "@/components/radar-sweep";
import { RoutePeek } from "@/components/route-peek";
import { SearchFilterHud } from "@/components/search-filter-hud";
import { CreatorCredit } from "@/components/creator-credit";
import { SettingsRail } from "@/components/settings-rail";
import { SkySideStack } from "@/components/sky-side-stack";
import { useI18n } from "@/hooks/use-i18n";
import { useAircraftRoute } from "@/hooks/use-aircraft-route";
import { useAircraftTrack } from "@/hooks/use-aircraft-track";
import { useAirports } from "@/hooks/use-airports";
import { useFlightLookup } from "@/hooks/use-flight-lookup";
import { useFlights } from "@/hooks/use-flights";
import { visibleAirports } from "@/lib/airports";
import { aircraftInViewport } from "@/lib/flight-coverage";
import { filterAircraft } from "@/lib/filters";
import { normalizeFlightQuery } from "@/lib/flight-query";
import { t as translate } from "@/lib/i18n";
import { readFlightSearchParam, readMyFlight, writeFlightSearchParam, writeMyFlight } from "@/lib/my-flight";
import { withCurrentLeg } from "@/lib/route";
import { isSameSelectedAircraft, mergeSelectedAircraft, stabilizeFleet } from "@/lib/selected-aircraft";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft } from "@/types/flight";

const RadarMap = dynamic(
  () => import("@/components/radar-map").then((mod) => mod.RadarMap),
  { ssr: false },
);

export function RadarApp() {
  const { locale, t } = useI18n();
  const viewport = useRadarStore((state) => state.viewport);
  const viewportReady = useRadarStore((state) => state.viewportReady);
  const filters = useRadarStore((state) => state.filters);
  const paused = useRadarStore((state) => state.paused);
  const selectedHex = useRadarStore((state) => state.selectedHex);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const airportDetailsOpen = useRadarStore((state) => state.airportDetailsOpen);
  const selectedAirport = useRadarStore((state) => state.selectedAirport);
  const airportFilter = useRadarStore((state) => state.airportFilter);
  const flights = useFlights(viewport, filters.kind === "military", paused, viewportReady);
  const [fleet, setFleet] = useState<Aircraft[]>([]);
  const [fleetFetchAt, setFleetFetchAt] = useState(0);
  const [fleetRadiusNm, setFleetRadiusNm] = useState(viewport.radiusNm);
  const incomingAircraft = flights.data?.aircraft ?? [];
  const identifiedAircraft = stabilizeFleet(
    fleet,
    incomingAircraft,
    viewport.radiusNm >= fleetRadiusNm,
    viewport,
  );
  if (flights.data && flights.data.fetchedAt !== fleetFetchAt) {
    setFleetFetchAt(flights.data.fetchedAt);
    setFleetRadiusNm(viewport.radiusNm);
    setFleet(identifiedAircraft);
  }
  const airportsQuery = useAirports(viewport, airportFilter, viewportReady);
  const airports =
    airportFilter === "off" ? [] : visibleAirports(airportsQuery.data ?? [], viewport.zoom);

  const visible = useMemo(() => {
    const inWindow = identifiedAircraft.filter((item) =>
      aircraftInViewport(item.lat, item.lon, viewport.lat, viewport.lon, viewport.radiusNm),
    );
    return filterAircraft(inWindow, filters);
  }, [identifiedAircraft, filters, viewport.lat, viewport.lon, viewport.radiusNm]);
  const urlFlight = normalizeFlightQuery(
    useSyncExternalStore(
      () => () => {},
      readFlightSearchParam,
      () => null,
    ),
  );
  const [manualFlight, setManualFlight] = useState<string | null | undefined>(undefined);
  const [introActive, setIntroActive] = useState(true);
  const finishIntro = useCallback(() => {
    setIntroActive(false);
  }, []);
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
  const scheduledFlight =
    trackedFlight && lookup.isFetched && !lookup.data?.aircraft ? (lookup.data?.schedule ?? null) : null;
  const findError =
    invalidQuery ||
    (trackedFlight &&
      (lookup.isError || (lookup.isFetched && !lookup.data?.aircraft && !lookup.data?.schedule)))
      ? t("flightNotFound")
      : null;
  const centeredHexRef = useRef<string | null>(null);
  const [lockedHex, setLockedHex] = useState<string | null>(null);
  const trackedHex = lookup.data?.aircraft?.hex ?? null;
  const [pinnedAircraft, setPinnedAircraft] = useState<Aircraft | null>(null);
  const liveSelected = visible.find((item) => item.hex === selectedHex)
    ?? identifiedAircraft.find((item) => item.hex === selectedHex)
    ?? (lookup.data?.aircraft?.hex === selectedHex ? lookup.data.aircraft : null)
    ?? (pinnedAircraft?.hex === selectedHex ? pinnedAircraft : null)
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
  const profileTrack = useMemo(() => {
    const points = trackQuery.data?.points ?? [];
    if (!selected) {
      return points;
    }
    return [
      ...points,
      {
        lat: selected.lat,
        lon: selected.lon,
        speedKt: selected.onGround ? 0 : selected.groundSpeedKt,
      },
    ];
  }, [selected, trackQuery.data?.points]);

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

  const openFactFlight = useCallback(
    (aircraft: Aircraft) => {
      setPinnedAircraft(aircraft);
      selectAircraft(aircraft.hex);
      window.dispatchEvent(
        new CustomEvent("flai:center", { detail: { lat: aircraft.lat, lon: aircraft.lon } }),
      );
    },
    [selectAircraft],
  );

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#030712] text-slate-100">
      <div className="absolute inset-0" inert={introActive}>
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
        <MapLegends />
        <SearchFilterHud
          aircraft={identifiedAircraft}
          refreshing={flights.isFetching}
          onFindFlight={findFlight}
          findingFlight={
            Boolean(trackedFlight) &&
            lookup.isFetching &&
            !lookup.data?.aircraft &&
            !lookup.data?.schedule
          }
          findError={findError}
          scheduledFlight={scheduledFlight}
          scheduledFlightQuery={trackedFlight}
          myFlight={myFlight}
          onOpenMyFlight={() => {
            if (myFlight) {
              findFlight(myFlight);
            }
          }}
          onClearMyFlight={() => writeMyFlight(null)}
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
        <SettingsRail
          onRefresh={() => {
            void flights.refetch();
          }}
          refreshing={flights.isFetching}
        />
        <SkySideStack onOpenFlight={openFactFlight} />
        <CreatorCredit />
        <AircraftDrawer
          aircraft={selected}
          open={detailsOpen}
          track={profileTrack}
        />
        <AirportDrawer airport={selectedAirport} open={airportDetailsOpen} />
      </div>
      {introActive ? <RadarSweep onDone={finishIntro} /> : null}
    </div>
  );
}
