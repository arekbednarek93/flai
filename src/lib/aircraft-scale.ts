import type { ExpressionSpecification } from "maplibre-gl";

const ICON_STOPS = [
  { zoom: 5, normal: 0.26, selected: 0.34 },
  { zoom: 7, normal: 0.38, selected: 0.48 },
  { zoom: 9, normal: 0.52, selected: 0.64 },
  { zoom: 11.5, normal: 0.68, selected: 0.82 },
] as const;

function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function aircraftIconSize(zoom: number, selected: boolean): number {
  const first = ICON_STOPS[0];
  const last = ICON_STOPS[ICON_STOPS.length - 1];
  if (zoom <= first.zoom) {
    return selected ? first.selected : first.normal;
  }
  if (zoom >= last.zoom) {
    return selected ? last.selected : last.normal;
  }

  for (let index = 1; index < ICON_STOPS.length; index += 1) {
    const previous = ICON_STOPS[index - 1];
    const next = ICON_STOPS[index];
    if (zoom <= next.zoom) {
      const amount = (zoom - previous.zoom) / (next.zoom - previous.zoom);
      return selected
        ? lerp(previous.selected, next.selected, amount)
        : lerp(previous.normal, next.normal, amount);
    }
  }

  return selected ? last.selected : last.normal;
}

export function aircraftIconSizeExpression(): ExpressionSpecification {
  return [
    "interpolate",
    ["linear"],
    ["zoom"],
    ...ICON_STOPS.flatMap((stop) => [
      stop.zoom,
      ["case", ["==", ["get", "selected"], 1], stop.selected, stop.normal],
    ]),
  ] as ExpressionSpecification;
}

export function aircraftHaloScale(zoom: number): number {
  if (zoom <= 5) {
    return 0.72;
  }
  if (zoom >= 11.5) {
    return 1.22;
  }
  return 0.72 + ((zoom - 5) / 6.5) * 0.5;
}
