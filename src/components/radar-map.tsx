"use client";

import { Map, getVersion, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { interpolateAircraft, toAircraftCollection, toEmergencyCollection } from "@/lib/aircraft-geojson";
import { OSM_FALLBACK_STYLE, darkBasemapStyle, tuneBasemapLabels } from "@/lib/basemaps";
import { viewportRadiusNm } from "@/lib/geo";
import { bindAircraftSelection, bindAirportSelection, bindMapCameraEvents, focusAircraft } from "@/lib/map-camera";
import {
  AIRCRAFT_LAYER,
  AIRCRAFT_SOURCE,
  EMERGENCY_SOURCE,
  ROUTE_AIRPORT_SOURCE,
  ROUTE_SOURCE,
  TRAIL_SOURCE,
  ensureRadarLayers,
  registerAircraftIcons,
  setGeoJsonData,
} from "@/lib/map-setup";
import { selectedPathCollections } from "@/lib/flight-path";
import { emphasizeRouteLayers } from "@/lib/map-route-layers";
import { startRadarMapLiveLoop } from "@/lib/radar-map-live";
import { addLocalizedMapControls, applyMapLibreLocale, mapLibreLocale } from "@/lib/map-locale";
import { useI18n } from "@/hooks/use-i18n";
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
  const trailRef = useRef<Array<{ lat: number; lon: number }>>([]);
  const locale = useRadarStore((state) => state.locale);
  const selectedHex = useRadarStore((state) => state.selectedHex);
  const detailsOpen = useRadarStore((state) => state.detailsOpen);
  const followSelected = useRadarStore((state) => state.followSelected);
  const paused = useRadarStore((state) => state.paused);
  const selectAircraft = useRadarStore((state) => state.selectAircraft);
  const selectAirport = useRadarStore((state) => state.selectAirport);
  const selectedAirport = useRadarStore((state) => state.selectedAirport);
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
      setGeoJsonData(map, AIRPORT_SOURCE, toAirportCollection(airports));
      setAirportSelection(map, selectedAirport?.id ?? null);
    }
  }, [aircraft, fetchedAt, selectedHex, followSelected, paused, route, track, airports, selectedAirport]);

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
      attributionControl: { compact: true },
      locale: mapLibreLocale(useRadarStore.getState().locale),
    });
    addLocalizedMapControls(map, useRadarStore.getState().locale);
    mapRef.current = map;
    bindAirportSelection(map, () => airportsRef.current, selectAirport);

    let viewportTimer = 0;
    const publishViewport = () => {
      window.clearTimeout(viewportTimer);
      viewportTimer = window.setTimeout(() => {
        const center = map.getCenter();
        const bounds = map.getBounds();
        const corner = bounds.getNorthEast();
        setViewport({
          lat: center.lat,
          lon: center.lng,
          radiusNm: viewportRadiusNm(center.lat, center.lng, corner.lat, corner.lng),
          zoom: map.getZoom(),
        });
      }, 400);
    };

    const onStyleReady = async () => {
      await registerAircraftIcons(map);
      tuneBasemapLabels(map, useRadarStore.getState().locale);
      ensureAirportLayers(map);
      ensureRadarLayers(map);
      raiseAirportLabelLayers(map);
      setGeoJsonData(map, AIRPORT_SOURCE, toAirportCollection(airportsRef.current));
      setAirportSelection(map, useRadarStore.getState().selectedAirport?.id ?? null);
      publishViewport();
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
    map.on("moveend", () => {
      if (!followRef.current) {
        publishViewport();
      }
    });
    bindAircraftSelection(map, AIRCRAFT_LAYER, selectAircraft);
    map.on("mouseenter", AIRCRAFT_LAYER, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", AIRCRAFT_LAYER, () => {
      map.getCanvas().style.cursor = "";
    });

    return () => {
      window.clearTimeout(viewportTimer);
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
    if (!map) {
      return;
    }
    const apply = () => {
      applyMapLibreLocale(map, locale);
      if (map.getStyle()?.layers?.length) {
        tuneBasemapLabels(map, locale);
      }
    };
    apply();
    map.on("style.load", apply);
    return () => {
      map.off("style.load", apply);
    };
  }, [locale]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getSource(ROUTE_SOURCE)) {
      return;
    }
    const selectedAircraft = aircraft.find((item) => item.hex === selectedHex);
    const aircraftPoint = selectedAircraft
      ? { lat: selectedAircraft.lat, lon: selectedAircraft.lon }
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
