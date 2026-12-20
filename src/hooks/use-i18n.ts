"use client";

import { t, type MessageKey } from "@/lib/i18n";
import { useRadarStore } from "@/store/radar-store";

export function useI18n() {
  const locale = useRadarStore((state) => state.locale);
  return {
    locale,
    t: (key: MessageKey) => t(locale, key),
  };
}
