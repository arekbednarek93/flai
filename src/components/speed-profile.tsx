"use client";

import { UnitValue } from "@/components/unit-value";
import { useI18n } from "@/hooks/use-i18n";
import { speedColor, speedSegments, speedStats } from "@/lib/track-speed";
import { formatSpeed } from "@/lib/units";
import type { TrackPoint, UnitSystem } from "@/types/flight";

const WIDTH = 240;
const HEIGHT = 56;
const PAD_X = 4;
const PAD_Y = 6;
const SCALE_MAX_KT = 540;

interface SpeedProfileProps {
  track: TrackPoint[];
  units: UnitSystem;
}

export function SpeedProfile({ track, units }: SpeedProfileProps) {
  const { locale, t } = useI18n();
  const segments = speedSegments(track);
  const stats = speedStats(track);

  if (track.length < 2) {
    return null;
  }

  if (!stats || segments.length < 2) {
    return (
      <section className="sp-section mb-3">
        <p className="sp-kicker">{t("speedProfile")}</p>
        <p className="mt-2 text-sm text-slate-400">{t("speedUnknown")}</p>
      </section>
    );
  }

  const samples = downsample(segments, 96);
  const innerW = WIDTH - PAD_X * 2;
  const innerH = HEIGHT - PAD_Y * 2;

  return (
    <section className="sp-section mb-3">
      <p className="sp-kicker">{t("speedProfile")}</p>
      <svg
        className="mt-2 h-16 w-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={t("speedProfile")}
      >
        <path
          d={`M ${PAD_X} ${HEIGHT - PAD_Y} H ${WIDTH - PAD_X}`}
          stroke="rgba(148,163,184,0.25)"
          strokeWidth="1"
        />
        {samples.map((segment, index) => {
          const previous = index === 0 ? segment.speedKt : (samples[index - 1]?.speedKt ?? null);
          if (previous == null || segment.speedKt == null) {
            return null;
          }
          const x1 = PAD_X + (index / samples.length) * innerW;
          const x2 = PAD_X + ((index + 1) / samples.length) * innerW;
          const y1 = yForSpeed(previous, innerH);
          const y2 = yForSpeed(segment.speedKt, innerH);
          return (
            <line
              key={`${index}-${segment.to.lat}-${segment.to.lon}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={speedColor(segment.speedKt)}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
        <div className="sp-metric">
          <dt>{t("speedMin")}</dt>
          <dd>
            <UnitValue>{formatSpeed(stats.minKt, units, locale)}</UnitValue>
          </dd>
        </div>
        <div className="sp-metric">
          <dt>{t("speedMax")}</dt>
          <dd>
            <UnitValue>{formatSpeed(stats.maxKt, units, locale)}</UnitValue>
          </dd>
        </div>
        <div className="sp-metric">
          <dt>{t("speedNow")}</dt>
          <dd>
            <UnitValue>{formatSpeed(stats.currentKt, units, locale)}</UnitValue>
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-[11px] leading-5 text-slate-500">{t("speedProfileHint")}</p>
    </section>
  );
}

function yForSpeed(speedKt: number | null, innerH: number): number {
  const ratio = speedKt == null ? 0 : Math.min(1, Math.max(0, speedKt / SCALE_MAX_KT));
  return PAD_Y + innerH - ratio * innerH;
}

function downsample<T>(items: T[], max: number): T[] {
  if (items.length <= max) {
    return items;
  }
  const step = items.length / max;
  return Array.from({ length: max }, (_, index) => items[Math.min(items.length - 1, Math.floor(index * step))]!);
}
