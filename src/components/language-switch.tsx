"use client";

import { LOCALES } from "@/lib/i18n";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";

export function LanguageSwitch() {
  const { locale, t } = useI18n();
  const setLocale = useRadarStore((state) => state.setLocale);

  return (
    <div className="flex flex-wrap items-center gap-1" role="group" aria-label={t("language")}>
      {LOCALES.map((item) => (
        <button
          key={item.id}
          type="button"
          className="sp-chip inline-flex items-center gap-1.5 px-2"
          aria-pressed={locale === item.id}
          aria-label={item.nativeName}
          onClick={() => setLocale(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
