import type { Map as MapLibreMap } from "maplibre-gl";
import {
  interpolateAircraft,
  toAircraftCollection,
  toEmergencyCollection,
} from "@/lib/aircraft-geojson";
import { selectedPathCollections } from "@/lib/flight-path";
import { followAircraftCamera } from "@/lib/map-camera";
import {
  AIRCRAFT_SOURCE,
  EMERGENCY_SOURCE,
  ROUTE_SOURCE,
  TRAIL_SOURCE,
  pulseRadarLayers,
  setGeoJsonData,
} from "@/lib/map-setup";
import type { Aircraft, FlightRoute, MapViewport, TrackPoint } from "@/types/flight";

interface RadarMapLiveOptions {
  getMap: () => MapLibreMap | null;
  aircraftRef: { current: Aircraft[] };
  fetchedAtRef: { current: number };
  selectedHexRef: { current: string | null };
  followRef: { current: boolean };
  pausedRef: { current: boolean };
  lastFollowViewportAt: { current: number };
  routeRef: { current: FlightRoute | null };
  trackRef: { current: TrackPoint[] };
  trailRef: { current: TrackPoint[] };
  setViewport: (viewport: MapViewport) => void;
}

export function startRadarMapLiveLoop(options: RadarMapLiveOptions): () => void {
  let frame = 0;
  let lastPulse = 0;
  let lastDraw = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = (timestamp: number) => {
    const map = options.getMap();
    if (map?.getSource(AIRCRAFT_SOURCE) && timestamp - lastDraw >= 100) {
      lastDraw = timestamp;
      const motionEnabled = !options.pausedRef.current && !reduceMotion && !document.hidden;
      const rendered = interpolateAircraft(
        options.aircraftRef.current,
        options.fetchedAtRef.current || Date.now(),
        Date.now(),
        motionEnabled,
      );
      const selected = options.selectedHexRef.current;
      setGeoJsonData(map, AIRCRAFT_SOURCE, toAircraftCollection(rendered, selected));
      setGeoJsonData(map, EMERGENCY_SOURCE, toEmergencyCollection(rendered));

      const selectedAircraft = rendered.find((item) => item.hex === selected);
      const aircraftPoint = selectedAircraft
        ? {
            lat: selectedAircraft.renderLat,
            lon: selectedAircraft.renderLon,
            timeMs: Date.now(),
            speedKt: selectedAircraft.onGround ? 0 : selectedAircraft.groundSpeedKt,
          }
        : null;
      const paths = selectedPathCollections(
        options.trackRef.current,
        options.trailRef.current,
        aircraftPoint,
        options.routeRef.current,
      );
      setGeoJsonData(map, TRAIL_SOURCE, paths.flown);
      setGeoJsonData(map, ROUTE_SOURCE, paths.remaining);
      if (selectedAircraft) {
        const last = options.trailRef.current.at(-1);
        if (
          !last ||
          Math.abs(last.lat - selectedAircraft.renderLat) > 0.0008 ||
          Math.abs(last.lon - selectedAircraft.renderLon) > 0.0008
        ) {
          options.trailRef.current = [
            ...options.trailRef.current,
            {
              lat: selectedAircraft.renderLat,
              lon: selectedAircraft.renderLon,
              timeMs: Date.now(),
              speedKt: selectedAircraft.onGround ? 0 : selectedAircraft.groundSpeedKt,
            },
          ].slice(-240);
        }
        if (options.followRef.current) {
          followAircraftCamera(
            map,
            selectedAircraft.renderLat,
            selectedAircraft.renderLon,
            timestamp,
            options.lastFollowViewportAt,
            options.setViewport,
          );
        }
      }

      if (!reduceMotion && timestamp - lastPulse > 80) {
        pulseRadarLayers(map, timestamp);
        lastPulse = timestamp;
      }
    }
    frame = window.requestAnimationFrame(tick);
  };

  frame = window.requestAnimationFrame(tick);
  return () => window.cancelAnimationFrame(frame);
}
