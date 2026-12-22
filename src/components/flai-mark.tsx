const JET_PATH =
  "M32 3.5c1.6 0 2.7 3.4 2.8 8.2v12.1l16.7 7.1v3.3l-16.5-3.4v12.4l6.2 4.6v2.5L32 47.8l-9.2 2.5v-2.5l6.2-4.6V30.8L12.5 34.2v-3.3l16.7-7.1V11.7C29.3 6.9 30.4 3.5 32 3.5Z";

interface FlaiMarkProps {
  className?: string;
}

export function FlaiMark({ className }: FlaiMarkProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={className}>
      <rect width="64" height="64" rx="16" fill="#07111F" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#67E8F9"
        strokeOpacity="0.7"
      />
      <circle cx="32" cy="32" r="22" stroke="#67E8F9" strokeOpacity="0.28" />
      <circle cx="32" cy="32" r="14" stroke="#67E8F9" strokeOpacity="0.5" />
      <path d="M32 32 L52 16 A24 24 0 0 1 54 32 Z" fill="#67E8F9" fillOpacity="0.22" />
      <g transform="translate(32 33) scale(0.7) translate(-32 -28)">
        <path d={JET_PATH} fill="#F4FBFF" stroke="#67E8F9" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
