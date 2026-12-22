import { FlaiMark } from "@/components/flai-mark";

const TICKS = Array.from({ length: 36 }, (_, index) => index);
const BLIPS = [
  { x: "63%", y: "34%", delay: "0.4s" },
  { x: "31%", y: "58%", delay: "1.3s" },
  { x: "71%", y: "67%", delay: "2.1s" },
  { x: "42%", y: "27%", delay: "2.8s" },
] as const;

function roundCoord(value: number): number {
  return Number(value.toFixed(2));
}

function tickPoints(index: number) {
  const angle = ((index * 10 - 90) * Math.PI) / 180;
  const major = index % 3 === 0;
  const outer = 186;
  const inner = major ? 170 : 178;
  return {
    x1: roundCoord(200 + Math.cos(angle) * inner),
    y1: roundCoord(200 + Math.sin(angle) * inner),
    x2: roundCoord(200 + Math.cos(angle) * outer),
    y2: roundCoord(200 + Math.sin(angle) * outer),
    major,
  };
}

export function RadarIntroScope() {
  return (
    <div className="sp-intro-scope" aria-hidden="true">
      <span className="sp-intro-cardinal sp-intro-n">N</span>
      <span className="sp-intro-cardinal sp-intro-e">E</span>
      <span className="sp-intro-cardinal sp-intro-s">S</span>
      <span className="sp-intro-cardinal sp-intro-w">W</span>
      <svg className="sp-intro-rings" viewBox="0 0 400 400">
        <circle className="sp-intro-ring sp-intro-ring-outer" cx="200" cy="200" r="186" />
        <circle className="sp-intro-ring" cx="200" cy="200" r="138" />
        <circle className="sp-intro-ring" cx="200" cy="200" r="90" />
        <path className="sp-intro-cross" d="M200 28 V128 M200 272 V372 M28 200 H128 M272 200 H372" />
        {TICKS.map((index) => {
          const tick = tickPoints(index);
          return (
            <line
              key={index}
              className={tick.major ? "sp-intro-tick sp-intro-tick-major" : "sp-intro-tick"}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
            />
          );
        })}
      </svg>
      <div className="sp-intro-beam" />
      {BLIPS.map((blip) => (
        <span
          key={`${blip.x}-${blip.y}`}
          className="sp-intro-blip"
          style={{ left: blip.x, top: blip.y, animationDelay: blip.delay }}
        />
      ))}
      <FlaiMark className="sp-intro-mark" />
    </div>
  );
}
