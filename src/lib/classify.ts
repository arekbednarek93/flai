import type {
  AircraftIconKind,
  AltitudeBand,
  RawAdsbAircraft,
} from "@/types/flight";

const EMERGENCY_SQUAWKS = new Set(["7500", "7600", "7700"]);

const HEAVY_TYPES = new Set([
  "A124",
  "A225",
  "A332",
  "A333",
  "A338",
  "A339",
  "A342",
  "A343",
  "A345",
  "A346",
  "A359",
  "A35K",
  "A388",
  "B742",
  "B744",
  "B748",
  "B772",
  "B773",
  "B77L",
  "B77W",
  "B788",
  "B789",
  "B78X",
  "BLCF",
  "C5",
  "C5M",
  "IL76",
  "K35R",
]);

const HELICOPTER_TYPES = new Set([
  "A109",
  "A119",
  "A139",
  "A169",
  "A189",
  "AS32",
  "AS50",
  "AS55",
  "AS65",
  "B06",
  "B407",
  "B412",
  "B429",
  "EC20",
  "EC25",
  "EC30",
  "EC35",
  "EC45",
  "EC55",
  "H125",
  "H135",
  "H145",
  "H155",
  "H160",
  "H175",
  "H215",
  "H225",
  "H47",
  "H53",
  "H60",
  "H64",
  "MI8",
  "NH90",
  "R22",
  "R44",
  "R66",
  "S76",
  "S92",
  "UH1",
]);

const TURBOPROP_TYPES = new Set([
  "AT43",
  "AT45",
  "AT72",
  "AT73",
  "AT75",
  "AT76",
  "B190",
  "BE20",
  "BE30",
  "C130",
  "C30J",
  "D228",
  "D328",
  "DH8A",
  "DH8B",
  "DH8C",
  "DH8D",
  "DHC6",
  "E110",
  "E120",
  "JS31",
  "JS41",
  "PC12",
  "SB20",
  "SF34",
  "SW4",
  "TBM7",
  "TBM8",
  "TBM9",
]);

export function normalizeSquawk(value: string | number | null | undefined): string | null {
  if (value == null || value === "") {
    return null;
  }
  return String(value).padStart(4, "0");
}

export function isEmergencySquawk(squawk: string | null): boolean {
  return squawk != null && EMERGENCY_SQUAWKS.has(squawk);
}

export function isMilitaryFlags(dbFlags: number | null | undefined): boolean {
  return typeof dbFlags === "number" && (dbFlags & 1) === 1;
}

export function classifyIcon(raw: {
  typeCode: string | null;
  category: string | null;
  description: string | null;
  military: boolean;
}): AircraftIconKind {
  const type = raw.typeCode?.toUpperCase() ?? "";
  const category = raw.category?.toUpperCase() ?? "";
  const description = raw.description?.toUpperCase() ?? "";

  if (
    category === "A7" ||
    HELICOPTER_TYPES.has(type) ||
    description.includes("HELICOPTER") ||
    description.includes("ROTORCRAFT")
  ) {
    return "helicopter";
  }
  if (raw.military) {
    return "military";
  }
  if (category === "A5" || HEAVY_TYPES.has(type)) {
    return "heavy";
  }
  if (
    TURBOPROP_TYPES.has(type) ||
    description.includes("TURBOPROP") ||
    description.includes("TURBO PROP")
  ) {
    return "turboprop";
  }
  if (!type && !category) {
    return "unknown";
  }
  return "jet";
}

export function altitudeBand(
  onGround: boolean,
  altBaroFt: number | null,
  emergency: boolean,
): AltitudeBand {
  if (emergency) {
    return "emergency";
  }
  if (onGround || (altBaroFt != null && altBaroFt < 100)) {
    return "ground";
  }
  if (altBaroFt == null) {
    return "cruise";
  }
  if (altBaroFt < 10_000) {
    return "low";
  }
  if (altBaroFt < 30_000) {
    return "cruise";
  }
  return "high";
}

export function readAltitude(raw: RawAdsbAircraft): {
  altBaroFt: number | null;
  onGround: boolean;
} {
  if (raw.alt_baro === "ground") {
    return { altBaroFt: 0, onGround: true };
  }
  if (typeof raw.alt_baro === "number") {
    return { altBaroFt: raw.alt_baro, onGround: false };
  }
  return { altBaroFt: null, onGround: false };
}
