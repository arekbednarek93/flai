import { en, pl } from "@/lib/i18n-messages";

export type Locale = "pl" | "en";

export const DEFAULT_LOCALE: Locale = "pl";

export const LOCALES: Array<{ id: Locale; label: string; nativeName: string }> = [
  { id: "pl", label: "PL", nativeName: "Polski" },
  { id: "en", label: "EN", nativeName: "English" },
];

export type MessageKey = keyof typeof pl;

const MESSAGES: Record<Locale, Record<MessageKey, string>> = { pl, en };

export function t(locale: Locale, key: MessageKey): string {
  return MESSAGES[locale][key];
}

export function messageKeys(): MessageKey[] {
  return Object.keys(pl) as MessageKey[];
}

export function aircraftCountLabel(count: number, locale: Locale): string {
  if (locale === "en") {
    return `${count} ${t(locale, count === 1 ? "aircraftOne" : "aircraftMany")}`;
  }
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

export function localeTag(locale: Locale): string {
  return locale === "pl" ? "pl-PL" : "en-US";
}

export function formatCountryName(code: string | null, locale: Locale): string {
  if (!code) {
    return "—";
  }
  try {
    return new Intl.DisplayNames([localeTag(locale)], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function formatCountryLabel(
  name: string | null,
  locale: Locale,
  isoCode: string | null = null,
): string {
  const code = isoCode?.trim() || (name && /^[A-Za-z]{2}$/.test(name) ? name : null);
  if (code) {
    return formatCountryName(code.toUpperCase(), locale);
  }
  return name?.trim() || "—";
}
