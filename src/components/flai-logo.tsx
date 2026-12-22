import { FlaiMark } from "@/components/flai-mark";

interface FlaiLogoProps {
  kicker: string;
  compact?: boolean;
}

export function FlaiLogo({ kicker, compact = false }: FlaiLogoProps) {
  return (
    <div className={`sp-brand flex shrink-0 items-center ${compact ? "gap-1.5" : "gap-2"}`}>
      <FlaiMark className={`sp-brand-mark shrink-0 ${compact ? "h-8 w-8" : "h-9 w-9"}`} />
      <div className="min-w-0">
        {compact ? null : <p className="sp-kicker hidden leading-none lg:block">{kicker}</p>}
        <h1 className={`sp-brand-name ${compact ? "sp-brand-name-compact" : ""}`}>FLAI</h1>
      </div>
    </div>
  );
}

