import { cs, de, en, es, fr, it, pl, uk } from "@/lib/i18n-messages";
import { formatLocalizedCountry } from "@/lib/country-names";

export type Locale = "pl" | "en" | "de" | "uk" | "cs" | "es" | "fr" | "it";

export const DEFAULT_LOCALE: Locale = "pl";

export const LOCALES: Array<{ id: Locale; label: string; nativeName: string }> = [
  { id: "pl", label: "PL", nativeName: "Polski" },
  { id: "en", label: "EN", nativeName: "English" },
  { id: "de", label: "DE", nativeName: "Deutsch" },
  { id: "uk", label: "UK", nativeName: "Українська" },
  { id: "cs", label: "CS", nativeName: "Čeština" },
  { id: "es", label: "ES", nativeName: "Español" },
  { id: "fr", label: "FR", nativeName: "Français" },
  { id: "it", label: "IT", nativeName: "Italiano" },
];

export type MessageKey = keyof typeof pl;

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { pl, en, de, uk, cs, es, fr, it };

const LOCALE_TAGS: Record<Locale, string> = {
  pl: "pl-PL",
  en: "en-US",
  de: "de-DE",
  uk: "uk-UA",
  cs: "cs-CZ",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
};

export function t(locale: Locale, key: MessageKey): string {
  return MESSAGES[locale][key];
}

export function messageKeys(): MessageKey[] {
  return Object.keys(pl) as MessageKey[];
}

export function aircraftCountLabel(count: number, locale: Locale): string {
  if (locale === "pl") {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (count === 1) {
      return `${count} ${t(locale, "aircraftOne")}`;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} ${t(locale, "aircraftFew")}`;
    }
    return `${count} ${t(locale, "aircraftMany")}`;
  }

  const rule = new Intl.PluralRules(localeTag(locale)).select(count);
  if (rule === "one") {
    return `${count} ${t(locale, "aircraftOne")}`;
  }
  if (rule === "few") {
    return `${count} ${t(locale, "aircraftFew")}`;
  }
  return `${count} ${t(locale, "aircraftMany")}`;
}

export function localeTag(locale: Locale): string {
  return LOCALE_TAGS[locale];
}

export function formatCountryName(code: string | null, locale: Locale): string {
  return formatLocalizedCountry(code, locale);
}

export function formatCountryLabel(
  name: string | null,
  locale: Locale,
  isoCode: string | null = null,
): string {
  return formatLocalizedCountry(name, locale, isoCode);
}
