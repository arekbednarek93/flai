export type AltitudeBand = "ground" | "low" | "cruise" | "high" | "emergency";

export type AircraftIconKind =
  | "jet"
  | "heavy"
  | "turboprop"
  | "helicopter"
  | "military"
  | "unknown";

export type DataSourceId = "adsb.lol" | "adsb.fi" | "opensky";

export type UnitSystem = "aviation" | "metric";

export type TrafficKind = "all" | "military" | "helicopter" | "cargo";
export type TrafficLayer = "airborne" | "ground" | "emergency";

export interface Aircraft {
  hex: string;
  callsign: string | null;
  registration: string | null;
  typeCode: string | null;
  description: string | null;
  operator: string | null;
  lat: number;
  lon: number;
  altBaroFt: number | null;
  altGeomFt: number | null;
  onGround: boolean;
  groundSpeedKt: number | null;
  trackDeg: number | null;
  navHeadingDeg: number | null;
  verticalRateFpm: number | null;
  squawk: string | null;
  category: string | null;
  seenSec: number | null;
  seenPosSec: number | null;
  military: boolean;
  cargo: boolean;
  icon: AircraftIconKind;
  emergency: boolean;
  indicatedAirspeedKt?: number | null;
  trueAirspeedKt?: number | null;
  mach?: number | null;
  headingDeg?: number | null;
  windDirectionDeg?: number | null;
  windSpeedKt?: number | null;
  outsideAirTempC?: number | null;
  selectedAltitudeFt?: number | null;
  selectedAltitudeFmsFt?: number | null;
  rollDeg?: number | null;
  trackRateDeg?: number | null;
  navQnhHpa?: number | null;
  navModes?: string[] | null;
  totalAirTempC?: number | null;
  geomRateFpm?: number | null;
  magHeadingDeg?: number | null;
  nic?: number | null;
  nacP?: number | null;
  sil?: number | null;
  rssi?: number | null;
  positionSource?: string | null;
}

export interface FlightsResponse {
  aircraft: Aircraft[];
  source: DataSourceId;
  fetchedAt: number;
  now: number;
  cached: boolean;
}

export interface AircraftPhoto {
  url: string;
  link: string;
  photographer: string;
  width: number;
  height: number;
}

export interface PhotoResponse {
  photo: AircraftPhoto | null;
}

export interface RouteAirport {
  icao: string;
  iata: string | null;
  name: string;
  city: string | null;
  lat: number;
  lon: number;
}

export interface FlightRoute {
  callsign: string;
  callsignIata: string | null;
  airlineCode: string | null;
  airlineName: string | null;
  airports: RouteAirport[];
  origin: RouteAirport;
  destination: RouteAirport;
  schedule?: Array<{
    origin: string;
    destination: string;
    departure: string;
    arrival: string;
  }>;
}

export interface AircraftDetails {
  registration: string | null;
  typeCode: string | null;
  typeName: string | null;
  manufacturer: string | null;
  operator: string | null;
  country: string | null;
  countryCode: string | null;
}

export interface AircraftDetailsResponse {
  details: AircraftDetails | null;
  route: FlightRoute | null;
}

export interface TrackPoint {
  lat: number;
  lon: number;
  timeMs?: number | null;
  speedKt?: number | null;
}

export interface TrackResponse {
  points: TrackPoint[];
}

export interface RouteResponse {
  route: FlightRoute | null;
}

export interface MapViewport {
  lat: number;
  lon: number;
  radiusNm: number;
  zoom: number;
}

export interface FlightFilters {
  query: string;
  kind: TrafficKind;
  showAirborne: boolean;
  showGround: boolean;
  showEmergency: boolean;
  minAltFt: number;
  maxAltFt: number;
}

export interface RawAdsbAircraft {
  hex?: string;
  flight?: string;
  r?: string;
  t?: string;
  desc?: string;
  ownOp?: string;
  lat?: number;
  lon?: number;
  alt_baro?: number | "ground" | null;
  alt_geom?: number | null;
  gs?: number | null;
  track?: number | null;
  nav_heading?: number | null;
  true_heading?: number | null;
  baro_rate?: number | null;
  geom_rate?: number | null;
  squawk?: string | number | null;
  category?: string | null;
  seen?: number | null;
  seen_pos?: number | null;
  dbFlags?: number | null;
  ias?: number | null;
  tas?: number | null;
  mach?: number | null;
  mag_heading?: number | null;
  wd?: number | null;
  ws?: number | null;
  oat?: number | null;
  nav_altitude_mcp?: number | null;
  nav_altitude_fms?: number | null;
  roll?: number | null;
  track_rate?: number | null;
  nav_qnh?: number | null;
  nav_modes?: string[] | null;
  tat?: number | null;
  nic?: number | null;
  nac_p?: number | null;
  sil?: number | null;
  rssi?: number | null;
  type?: string | null;
}

export interface RawAdsbResponse {
  ac?: RawAdsbAircraft[];
  aircraft?: RawAdsbAircraft[];
  now?: number;
  msg?: string;
  total?: number;
}
