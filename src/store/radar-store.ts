import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AirportFilter, MapAirport } from "@/lib/airports";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";
import {
  AIRPORT_SCOPE_VERSION,
  normalizeAltitudeRange,
  sanitizePreferences,
} from "@/lib/preferences";
import type {
  FlightFilters,
  MapViewport,
  TrafficKind,
  TrafficLayer,
  UnitSystem,
} from "@/types/flight";

const DEFAULT_VIEWPORT: MapViewport = {
  lat: 52.23,
  lon: 21.01,
  radiusNm: 80,
  zoom: 7,
};

const DEFAULT_FILTERS: FlightFilters = {
  query: "",
  kind: "all",
  showAirborne: true,
  showGround: false,
  showEmergency: false,
  minAltFt: 0,
  maxAltFt: 50_000,
};

interface RadarState {
  selectedHex: string | null;
  detailsOpen: boolean;
  selectedAirport: MapAirport | null;
  airportDetailsOpen: boolean;
  followSelected: boolean;
  paused: boolean;
  units: UnitSystem;
  locale: Locale;
  airportFilter: AirportFilter;
  skyFactsEnabled: boolean;
  atcBoundaries: boolean;
  viewport: MapViewport;
  viewportReady: boolean;
  filters: FlightFilters;
  userLocation: { lat: number; lon: number } | null;
  selectAircraft: (hex: string | null) => void;
  closeDetails: () => void;
  selectAirport: (airport: MapAirport | null) => void;
  closeAirportDetails: () => void;
  setFollowSelected: (follow: boolean) => void;
  setPaused: (paused: boolean) => void;
  setUnits: (units: UnitSystem) => void;
  setLocale: (locale: Locale) => void;
  setAirportFilter: (airportFilter: AirportFilter) => void;
  setSkyFactsEnabled: (skyFactsEnabled: boolean) => void;
  setAtcBoundaries: (atcBoundaries: boolean) => void;
  setViewport: (viewport: MapViewport) => void;
  setQuery: (query: string) => void;
  setTrafficKind: (kind: TrafficKind) => void;
  setTrafficLayer: (layer: TrafficLayer, visible: boolean) => void;
  setAltitudeRange: (minAltFt: number, maxAltFt: number) => void;
  setUserLocation: (location: { lat: number; lon: number } | null) => void;
}

export const useRadarStore = create<RadarState>()(
  persist(
    (set) => ({
      selectedHex: null,
      detailsOpen: false,
      selectedAirport: null,
      airportDetailsOpen: false,
      followSelected: false,
      paused: false,
      units: "aviation",
      locale: DEFAULT_LOCALE,
      airportFilter: "civilian",
      skyFactsEnabled: true,
      atcBoundaries: false,
      viewport: DEFAULT_VIEWPORT,
      viewportReady: false,
      filters: DEFAULT_FILTERS,
      userLocation: null,
      selectAircraft: (hex) =>
        set((state) => ({
          selectedHex: hex,
          detailsOpen: hex != null,
          followSelected: hex ? state.followSelected : false,
          selectedAirport: hex ? null : state.selectedAirport,
          airportDetailsOpen: hex ? false : state.airportDetailsOpen,
        })),
      closeDetails: () => set({ detailsOpen: false }),
      selectAirport: (airport) =>
        set({
          selectedAirport: airport,
          airportDetailsOpen: airport != null,
          detailsOpen: false,
        }),
      closeAirportDetails: () => set({ airportDetailsOpen: false }),
      setFollowSelected: (followSelected) => set({ followSelected }),
      setPaused: (paused) => set({ paused }),
      setUnits: (units) => set({ units }),
      setLocale: (locale) => set({ locale }),
      setAirportFilter: (airportFilter) => set({ airportFilter }),
      setSkyFactsEnabled: (skyFactsEnabled) => set({ skyFactsEnabled }),
      setAtcBoundaries: (atcBoundaries) => set({ atcBoundaries }),
      setViewport: (viewport) => set({ viewport, viewportReady: true }),
      setQuery: (query) =>
        set((state) => ({ filters: { ...state.filters, query } })),
      setTrafficKind: (kind) =>
        set((state) => ({ filters: { ...state.filters, kind } })),
      setTrafficLayer: (layer, visible) =>
        set((state) => ({
          filters: {
            ...state.filters,
            showAirborne: layer === "airborne" ? visible : state.filters.showAirborne,
            showGround: layer === "ground" ? visible : state.filters.showGround,
            showEmergency: layer === "emergency" ? visible : state.filters.showEmergency,
          },
        })),
      setAltitudeRange: (minAltFt, maxAltFt) =>
        set((state) => ({
          filters: { ...state.filters, ...normalizeAltitudeRange(minAltFt, maxAltFt) },
        })),
      setUserLocation: (userLocation) => set({ userLocation }),
    }),
    {
      name: "flai-preferences",
      skipHydration: true,
      partialize: (state) => ({
        units: state.units,
        locale: state.locale,
        airportFilter: state.airportFilter,
        airportScopeVersion: AIRPORT_SCOPE_VERSION,
        skyFactsEnabled: state.skyFactsEnabled,
        atcBoundaries: state.atcBoundaries,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...sanitizePreferences(persisted),
      }),
    },
  ),
);
