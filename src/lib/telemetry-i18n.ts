import type { Locale } from "@/lib/i18n";

const CATEGORY_LABELS: Record<string, Partial<Record<Locale, string>>> = {
  A0: { pl: "Brak kategorii", en: "No category" },
  A1: { pl: "Lekki", en: "Light" },
  A2: { pl: "Mały", en: "Small" },
  A3: { pl: "Duży", en: "Large" },
  A4: { pl: "Duży z silnym wirem", en: "High vortex large" },
  A5: { pl: "Ciężki", en: "Heavy" },
  A6: { pl: "Wysokowyczynowy", en: "High performance" },
  A7: { pl: "Śmigłowiec", en: "Rotorcraft" },
  B0: { pl: "Brak kategorii", en: "No category" },
  B1: { pl: "Szybowiec", en: "Glider" },
  B2: { pl: "Lżejszy od powietrza", en: "Lighter-than-air" },
  B3: { pl: "Spadochroniarz", en: "Parachutist" },
  B4: { pl: "Ultralekki", en: "Ultralight" },
  B6: { pl: "Bezzałogowy", en: "UAV" },
  B7: { pl: "Pojazd kosmiczny", en: "Space vehicle" },
  C0: { pl: "Brak kategorii", en: "No category" },
  C1: { pl: "Pojazd ratunkowy", en: "Emergency vehicle" },
  C2: { pl: "Pojazd obsługi", en: "Service vehicle" },
  C3: { pl: "Przeszkoda punktowa", en: "Point obstacle" },
  C4: { pl: "Przeszkoda grupowa", en: "Cluster obstacle" },
};

const NAV_MODE_LABELS: Record<string, Partial<Record<Locale, string>>> = {
  autopilot: { pl: "Autopilot", en: "Autopilot" },
  vnav: { pl: "Nawigacja pionowa", en: "VNAV" },
  lnav: { pl: "Nawigacja pozioma", en: "LNAV" },
  althold: { pl: "Utrzymanie wysokości", en: "Altitude hold" },
  approach: { pl: "Podejście", en: "Approach" },
  tcas: { pl: "TCAS", en: "TCAS" },
};

export function formatAircraftCategory(category: string | null | undefined, locale: Locale): string {
  const code = category?.trim().toUpperCase();
  if (!code) {
    return "—";
  }
  const label = CATEGORY_LABELS[code]?.[locale] ?? CATEGORY_LABELS[code]?.en;
  return label ? `${label} (${code})` : code;
}

export function formatNavModes(modes: string[] | null | undefined, locale: Locale): string {
  if (!modes || modes.length === 0) {
    return "—";
  }
  return modes
    .map((mode) => {
      const labels = NAV_MODE_LABELS[mode.trim().toLowerCase()];
      return labels?.[locale] ?? labels?.en ?? mode;
    })
    .join(", ");
}
