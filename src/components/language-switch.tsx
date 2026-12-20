"use client";

import { LOCALES } from "@/lib/i18n";
import { useI18n } from "@/hooks/use-i18n";
import { useRadarStore } from "@/store/radar-store";

function Flag({ locale }: { locale: "pl" | "en" }) {
  if (locale === "pl") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 12" className="h-3 w-4 overflow-hidden rounded-[2px]">
        <rect width="16" height="6" fill="#fff" />
        <rect y="6" width="16" height="6" fill="#dc143c" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 16 12" className="h-3 w-4 overflow-hidden rounded-[2px]">
      <rect width="16" height="12" fill="#012169" />
      <path d="M0 0 L16 12 M16 0 L0 12" stroke="#fff" strokeWidth="2.2" />
      <path d="M0 0 L16 12 M16 0 L0 12" stroke="#c8102e" strokeWidth="1.1" />
      <path d="M8 0 V12 M0 6 H16" stroke="#fff" strokeWidth="3.2" />
      <path d="M8 0 V12 M0 6 H16" stroke="#c8102e" strokeWidth="1.8" />
    </svg>
  );
}

export function LanguageSwitch() {
  const { locale, t } = useI18n();
  const setLocale = useRadarStore((state) => state.setLocale);

  return (
    <div className="flex items-center gap-1" role="group" aria-label={t("language")}>
      {LOCALES.map((item) => (
        <button
          key={item.id}
          type="button"
          className="sp-chip inline-flex items-center gap-1.5 px-2"
          aria-pressed={locale === item.id}
          aria-label={item.nativeName}
          onClick={() => setLocale(item.id)}
        >
          <Flag locale={item.id} />
          <span className="hidden sm:inline">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
