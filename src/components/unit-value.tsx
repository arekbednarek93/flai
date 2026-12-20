"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";

interface UnitValueProps {
  children: ReactNode;
  className?: string;
}

export function UnitValue({ children, className = "" }: UnitValueProps) {
  const { t } = useI18n();
  const units = useRadarStore((state) => state.units);
  const setUnits = useRadarStore((state) => state.setUnits);

  if (children === "—" || children == null) {
    return <span className={className}>{children}</span>;
  }

  return (
    <button
      type="button"
      className={`sp-unit ${className}`.trim()}
      title={t("switchUnits")}
      aria-label={`${t("switchUnits")}: ${typeof children === "string" ? children : ""}`}
      onClick={() => setUnits(units === "aviation" ? "metric" : "aviation")}
    >
      {children}
    </button>
  );
}
