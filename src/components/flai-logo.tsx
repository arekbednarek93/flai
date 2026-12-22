import { FlaiMark } from "@/components/flai-mark";

interface FlaiLogoProps {
  kicker: string;
}

export function FlaiLogo({ kicker }: FlaiLogoProps) {
  return (
    <div className="sp-brand flex min-w-0 items-center gap-3">
      <FlaiMark className="sp-brand-mark h-9 w-9 shrink-0 sm:h-14 sm:w-14" />
      <div className="min-w-0">
        <p className="sp-kicker hidden leading-none min-[400px]:block">{kicker}</p>
        <h1 className="sp-brand-name">FLAI</h1>
      </div>
    </div>
  );
}
