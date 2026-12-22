"use client";

import { Map, getVersion, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { interpolateAircraft, toAircraftCollection, toEmergencyCollection } from "@/lib/aircraft-geojson";
import { OSM_FALLBACK_STYLE, darkBasemapStyle, tuneBasemapLabels } from "@/lib/basemaps";
import { readMapViewport } from "@/lib/map-viewport";
import { bindAircraftSelection, bindAirportSelection, bindMapBackgroundDismiss, bindMapCameraEvents, focusAircraft, releaseFollowOnUserGesture } from "@/lib/map-camera";
import {
  AIRCRAFT_LABEL_LAYER,
  AIRCRAFT_LAYER,
  AIRCRAFT_SOURCE,
  SELECTED_LAYER,
  EMERGENCY_SOURCE,
  ROUTE_AIRPORT_SOURCE,
  ROUTE_SOURCE,
  TRAIL_SOURCE,
  ensureRadarLayers,
  registerAircraftIcons,
  setGeoJsonData,
  setUserLocationMarker,
} from "@/lib/map-setup";
import { selectedPathCollections } from "@/lib/flight-path";
import { emphasizeRouteLayers } from "@/lib/map-route-layers";
import { startRadarMapLiveLoop } from "@/lib/radar-map-live";
import { addLocalizedMapControls, mapLibreLocale } from "@/lib/map-locale";
import { applyMapDisplay } from "@/lib/map-display";
import { useI18n } from "@/hooks/use-i18n";
import { useMapDisplay } from "@/hooks/use-map-display";
import { createMoveDebouncer, MAP_MOVE_DEBOUNCE_MS } from "@/lib/map-viewport-debounce";
import { toAirportCollection, type MapAirport } from "@/lib/airports";
import { AIRPORT_SOURCE, ensureAirportLayers, raiseAirportLabelLayers, setAirportSelection } from "@/lib/map-airport-layers";
import { toRouteAirportCollection } from "@/lib/route-geojson";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft, FlightRoute, TrackPoint } from "@/types/flight";

setWorkerUrl(`/vendor/maplibre-gl/${getVersion()}/maplibre-gl-worker.mjs`);

interface RadarMapProps {
  aircraft: Aircraft[];
  fetchedAt: number;
  route: FlightRoute | null;
  track: TrackPoint[];
  airports: MapAirport[];
}

export function RadarMap({ aircraft, fetchedAt, route, track, airports }: RadarMapProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const aircraftRef = useRef(aircraft);
  const fetchedAtRef = useRef(fetchedAt);
  const trailRef = useRef<TrackPoint[]>([]);
  const locale = useRadarStore((state) => state.locale);
  const selectedHex = useRadarStore((state) => state.selectedHex);
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const followSelected = useRadarStore((state) => state.followSelected);
  const paused = useRadarStore((state) => state.paused);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const selectAirport = useRadarStore((state) => state.selectAirport);
  const selectedAirport = useRadarStore((state) => state.selectedAirport);
  const userLocation = useRadarStore((state) => state.userLocation);
  const setViewport = useRadarStore((state) => state.setViewport);

  const selectedHexRef = useRef(selectedHex);
  const followRef = useRef(followSelected);
  const pausedRef = useRef(paused);
  const lastFollowViewportAt = useRef(0);
  const routeRef = useRef(route);
  const trackRef = useRef(track);
  const airportsRef = useRef(airports);

  useEffect(() => {
    aircraftRef.current = aircraft;
    fetchedAtRef.current = fetchedAt;
    selectedHexRef.current = selectedHex;
    followRef.current = followSelected;
    pausedRef.current = paused;
    routeRef.current = route;
    trackRef.current = track;
    airportsRef.current = airports;
    const map = mapRef.current;
    if (map?.getSource(AIRPORT_SOURCE)) {
      setGeoJsonData(map, AIRPORT_SOURCE, toAirportCollection(airports, locale));
      setAirportSelection(map, selectedAirport?.id ?? null);
    }
  }, [aircraft, fetchedAt, selectedHex, followSelected, paused, route, track, airports, selectedAirport, locale]);

  useEffect(() => {
    trailRef.current = [];
  }, [selectedHex]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    const viewport = useRadarStore.getState().viewport;
    const map = new Map({
      container: containerRef.current,
      style: darkBasemapStyle(),
      center: [viewport.lon, viewport.lat],
      zoom: viewport.zoom,
      pitch: 0,
      maxPitch: 0,
      attributionControl: false,
      locale: mapLibreLocale(useRadarStore.getState().locale),
    });
    addLocalizedMapControls(map, useRadarStore.getState().locale);
    mapRef.current = map;
    bindAirportSelection(map, () => airportsRef.current, selectAirport);

    const publishViewportNow = () => {
      if (map.isMoving()) {
        publishViewport();
        return;
      }
      setViewport(readMapViewport(map));
    };
    const viewportDebouncer = createMoveDebouncer(MAP_MOVE_DEBOUNCE_MS, publishViewportNow);
    const publishViewport = () => {
      viewportDebouncer.schedule();
    };

    const onStyleReady = async () => {
      await registerAircraftIcons(map);
      tuneBasemapLabels(map, useRadarStore.getState().locale);
      ensureAirportLayers(map);
      ensureRadarLayers(map);
      raiseAirportLabelLayers(map);
      setGeoJsonData(map, AIRPORT_SOURCE, toAirportCollection(airportsRef.current, useRadarStore.getState().locale));
      setAirportSelection(map, useRadarStore.getState().selectedAirport?.id ?? null);
      setUserLocationMarker(map, useRadarStore.getState().userLocation);
      applyMapDisplay(map, useRadarStore.getState().atcBoundaries);
      publishViewportNow();
    };

    map.on("load", () => {
      map.resize();
      void onStyleReady();
    });
    map.on("style.load", () => {
      void onStyleReady();
    });
    map.on("error", (event) => {
      const message = String(event.error?.message ?? "");
      if (message.toLowerCase().includes("failed to load style")) {
        map.setStyle(OSM_FALLBACK_STYLE);
      }
    });
    const releaseFollow = (event: { originalEvent?: unknown }) => {
      releaseFollowOnUserGesture(event, followRef);
    };
    const releaseFollowFromWheel = (event: WheelEvent) => {
      releaseFollowOnUserGesture({ originalEvent: event }, followRef);
    };
    map.on("dragstart", releaseFollow);
    map.on("zoomstart", releaseFollow);
    map.on("rotatestart", releaseFollow);
    map.getCanvas().addEventListener("wheel", releaseFollowFromWheel, { passive: true });
    map.on("movestart", () => {
      viewportDebouncer.cancel();
    });
    map.on("moveend", () => {
      if (!followRef.current) {
        publishViewport();
      }
    });
    bindAircraftSelection(map, AIRCRAFT_LAYER, selectAircraft);
    map.on("click", () => {
      window.dispatchEvent(new Event("flai:map-interact"));
    });
    bindMapBackgroundDismiss(
      map,
      [
        AIRCRAFT_LAYER,
        AIRCRAFT_LABEL_LAYER,
        SELECTED_LAYER,
        "city-airport-points",
        "city-airport-labels",
        "route-airport-points",
        "route-airport-labels",
      ],
      () => {
        if (useRadarStore.getState().detailsOpen) {
          useRadarStore.getState().closeDetails();
        }
      },
    );
    map.on("mouseenter", AIRCRAFT_LAYER, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", AIRCRAFT_LAYER, () => {
      map.getCanvas().style.cursor = "";
    });

    return () => {
      viewportDebouncer.cancel();
      map.getCanvas().removeEventListener("wheel", releaseFollowFromWheel);
      map.remove();
      mapRef.current = null;
    };
  }, [selectAircraft, selectAirport, setViewport]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedHex) return;
    const target = aircraftRef.current.find((item) => item.hex === selectedHex);
    if (target) focusAircraft(map, target.lon, target.lat);
  }, [selectedHex]);

  useEffect(() => bindMapCameraEvents(() => mapRef.current), []);

  useEffect(() => {
    const map = mapRef.current;
    if (map?.getSource("user-location")) {
      setUserLocationMarker(map, userLocation);
    }
  }, [userLocation]);

  useMapDisplay(mapRef);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(ROUTE_SOURCE)) {
      return;
    }
    const selectedAircraft = aircraft.find((item) => item.hex === selectedHex);
    const aircraftPoint = selectedAircraft
      ? {
          lat: selectedAircraft.lat,
          lon: selectedAircraft.lon,
          timeMs: Date.now(),
          speedKt: selectedAircraft.onGround ? 0 : selectedAircraft.groundSpeedKt,
        }
      : null;
    const paths = selectedPathCollections(track, trailRef.current, aircraftPoint, route);
    setGeoJsonData(map, TRAIL_SOURCE, paths.flown);
    setGeoJsonData(map, ROUTE_SOURCE, paths.remaining);
    setGeoJsonData(map, ROUTE_AIRPORT_SOURCE, toRouteAirportCollection(route, locale));
    emphasizeRouteLayers(map, Boolean(route) && !detailsOpen);
  }, [aircraft, detailsOpen, locale, route, selectedHex, track]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(AIRCRAFT_SOURCE)) {
      return;
    }
    const rendered = interpolateAircraft(
      aircraft,
      fetchedAt || Date.now(),
      Date.now(),
      !paused,
    );
    setGeoJsonData(map, AIRCRAFT_SOURCE, toAircraftCollection(rendered, selectedHex));
    setGeoJsonData(map, EMERGENCY_SOURCE, toEmergencyCollection(rendered));
  }, [aircraft, fetchedAt, paused, selectedHex]);

  useEffect(
    () =>
      startRadarMapLiveLoop({
        getMap: () => mapRef.current,
        aircraftRef,
        fetchedAtRef,
        selectedHexRef,
        followRef,
        pausedRef,
        lastFollowViewportAt,
        routeRef,
        trackRef,
        trailRef,
        setViewport,
      }),
    [setViewport],
  );

  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        id="radar-map"
        className="h-full w-full"
        role="application"
        aria-label={t("radarMap")}
      />
    </div>
  );
}
