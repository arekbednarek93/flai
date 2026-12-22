import type { AircraftIconKind, AltitudeBand } from "@/types/flight";

export const ICON_KINDS: AircraftIconKind[] = [
  "jet",
  "heavy",
  "turboprop",
  "helicopter",
  "military",
  "unknown",
];

export const ALTITUDE_BANDS: AltitudeBand[] = [
  "ground",
  "low",
  "cruise",
  "high",
  "emergency",
];

export const BAND_COLORS: Record<AltitudeBand, string> = {
  ground: "#4ade80",
  low: "#facc15",
  cruise: "#22d3ee",
  high: "#c084fc",
  emergency: "#ef4444",
};

export const AIRCRAFT_ICON_PATHS: Record<AircraftIconKind, string> = {
  jet: "M32 3.5c1.6 0 2.7 3.4 2.8 8.2v12.1l16.7 7.1v3.3l-16.5-3.4v12.4l6.2 4.6v2.5L32 47.8l-9.2 2.5v-2.5l6.2-4.6V30.8L12.5 34.2v-3.3l16.7-7.1V11.7C29.3 6.9 30.4 3.5 32 3.5Z",
  heavy:
    "M32 2.8c1.8 0 3 3.6 3.1 8.8v11.2L58 31.2v3.6L35.1 31.2v14.2l7.4 5.2v2.7L32 50.4l-10.5 2.9v-2.7l7.4-5.2V31.2L6 34.8v-3.6l22.9-8.4V11.6C29 6.4 30.2 2.8 32 2.8Z",
  turboprop:
    "M32 5.2c1.4 0 2.3 2.8 2.4 6.8v11.4l12.8 3.4v2.8l-12.6-1.6v13.3l5.4 3.8v2.2L32 45.2l-8 2.1v-2.2l5.4-3.8V28l-12.6 1.6v-2.8l12.8-3.4V12c.1-4 1-6.8 2.4-6.8ZM16.2 22.4h4.2v8.4h-4.2zm27.4 0h4.2v8.4h-4.2Z",
  helicopter:
    "M31 6.2h2v5.2h11.8v2.2H33v8.2c4.8.6 8.4 3.4 8.4 7.1 0 3.9-4.2 7-9.4 7s-9.4-3.1-9.4-7c0-3.7 3.6-6.5 8.4-7.1v-8.2H19.2v-2.2H31V6.2Zm1 16.4c-3.3 0-6 1.8-6 4.1s2.7 4.1 6 4.1 6-1.8 6-4.1-2.7-4.1-6-4.1Zm-1.1 20.2h2.2v8.4l3.4 3.2h-9l3.4-3.2v-8.4Z",
  military:
    "M32 3.2 36.8 22l18.4 14.6-2.2 2.2-15.2-6.2-1.6 12.6 5.4 4.2v2.4L32 49.2l-9.6 2.6v-2.4l5.4-4.2-1.6-12.6-15.2 6.2-2.2-2.2L27.2 22 32 3.2Z",
  unknown:
    "M32 6.5 41.5 32 32 57.5 22.5 32 32 6.5Zm0 8.2L27.2 32 32 49.3 36.8 32 32 14.7Z",
};

export function aircraftSvg(kind: AircraftIconKind, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">
    <path d="${AIRCRAFT_ICON_PATHS[kind]}" fill="${color}" stroke="#020617" stroke-width="1.6" stroke-linejoin="round"/>
  </svg>`;
}

export function iconImageId(kind: AircraftIconKind, band: AltitudeBand): string {
  return `${kind}-${band}`;
}

export async function rasterizeSvg(svg: string, size = 128): Promise<ImageData> {
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);

  try {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Canvas 2D context unavailable");
    }
    context.drawImage(image, 0, 0, size, size);
    return context.getImageData(0, 0, size, size);
  } finally {
    URL.revokeObjectURL(url);
  }
}
