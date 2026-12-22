import type { Locale } from "@/lib/i18n";

const AIRPORT_NAME_PL: Record<string, string> = {
  EPWA: "Lotnisko Chopina w Warszawie",
  EPMO: "Lotnisko Warszawa-Modlin",
  EPRA: "Port lotniczy Warszawa-Radom",
  EPKK: "Port lotniczy Kraków-Balice im. Jana Pawła II",
  EPGD: "Port lotniczy Gdańsk im. Lecha Wałęsy",
  EPKT: "Port lotniczy Katowice im. Wojciecha Korfantego",
  EPWR: "Port lotniczy Wrocław im. Mikołaja Kopernika",
  EPPO: "Port lotniczy Poznań-Ławica",
  EPLL: "Port lotniczy Łódź im. Władysława Reymonta",
  EPRZ: "Port lotniczy Rzeszów-Jasionka",
  EPSC: "Port lotniczy Szczecin-Goleniów im. Solidarności",
  EPLB: "Port lotniczy Lublin",
  EPBY: "Port lotniczy Bydgoszcz im. Ignacego Jana Paderewskiego",
  EPSY: "Port lotniczy Olsztyn-Mazury",
  EPZG: "Port lotniczy Zielona Góra-Babimost",
  EPLK: "Baza lotnicza Łask",
  EPKS: "Baza lotnicza Poznań-Krzesiny",
  EPMB: "Baza lotnicza Malbork",
  EPMI: "Baza lotnicza Mirosławiec",
  EPMM: "Baza lotnicza Mińsk Mazowiecki",
  EPDE: "Baza lotnicza Dęblin",
  EPPW: "Baza lotnicza Powidz",
  EPSN: "Baza lotnicza Świdwin",
  EPTM: "Baza lotnicza Tomaszów Mazowiecki",
  EPIR: "Baza lotnicza Inowrocław",
  EPLY: "Baza lotnicza Łęczyca-Leźnica Wielka",
  EPCE: "Baza lotnictwa morskiego Cewice",
  EPDA: "Baza lotnictwa morskiego Darłowo",
  EPPT: "Lotnisko Piotrków Trybunalski-Bujny",
  EPOK: "Baza lotnicza Oksywie / Lotnisko Gdynia-Kosakowo",
};

const PLACE_PL: Record<string, string> = {
  Warsaw: "Warszawa",
  Krakow: "Kraków",
  Cracow: "Kraków",
  Gdansk: "Gdańsk",
  Wroclaw: "Wrocław",
  Poznan: "Poznań",
  Lodz: "Łódź",
  Rzeszow: "Rzeszów",
  "Zielona Gora": "Zielona Góra",
  Deblin: "Dęblin",
  Swidwin: "Świdwin",
  Miroslawiec: "Mirosławiec",
  "Minsk Mazowiecki": "Mińsk Mazowiecki",
  Inowroclaw: "Inowrocław",
};

const SUFFIX_RULES: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\s+Naval Air Base$/i, label: "Baza lotnictwa morskiego" },
  { pattern: /\s+Military Air Base$/i, label: "Baza lotnicza" },
  { pattern: /\s+Air Force Base$/i, label: "Baza lotnicza" },
  { pattern: /\s+Air Base$/i, label: "Baza lotnicza" },
  { pattern: /\s+International Airport$/i, label: "Port lotniczy" },
  { pattern: /\s+Regional Airport$/i, label: "Port lotniczy" },
  { pattern: /\s+Municipal Airport$/i, label: "Lotnisko" },
  { pattern: /\s+Airport$/i, label: "Lotnisko" },
  { pattern: /\s+Airfield$/i, label: "Lotnisko" },
  { pattern: /\s+Aerodrome$/i, label: "Lotnisko" },
  { pattern: /\s+Airstrip$/i, label: "Lądowisko" },
  { pattern: /\s+Highway Strip$/i, label: "Drogowy odcinek lotniskowy" },
  { pattern: /\s+Landing Strip$/i, label: "Lądowisko" },
  { pattern: /\s+Ultralight Strip$/i, label: "Lądowisko ultralekkie" },
  { pattern: /\s+Glider Field$/i, label: "Lotnisko szybowcowe" },
  { pattern: /\s+Paraglider Field$/i, label: "Lądowisko paralotniowe" },
  { pattern: /\s+Landing Site$/i, label: "Lądowisko" },
  { pattern: /\s+Field$/i, label: "Lądowisko" },
];

export function localizeAirportName(
  name: string,
  locale: Locale,
  icao?: string | null,
): string {
  if (locale !== "pl") {
    return name;
  }
  const override = icao ? AIRPORT_NAME_PL[icao.toUpperCase()] : undefined;
  if (override) {
    return override;
  }
  const note = name.match(/\s+\(([^)]+)\)\s*$/);
  const core = note ? name.slice(0, note.index).trim() : name;
  const translatedCore = core.includes(" / ")
    ? core
        .split(" / ")
        .map((part) => translateAirportCore(part.trim()))
        .join(" / ")
    : translateAirportCore(core);
  const translatedNote = note ? translateAirportNote(note[1] ?? "") : "";
  return translatedNote ? `${translatedCore} (${translatedNote})` : translatedCore;
}

function translateAirportCore(name: string): string {
  if (/(lotnisko|lądowisko|port lotniczy|baza lotnicza)/i.test(name)) {
    return name;
  }
  for (const rule of SUFFIX_RULES) {
    if (rule.pattern.test(name)) {
      const place = localizeAirportPlace(name.replace(rule.pattern, "").trim());
      return place ? `${rule.label} ${place}` : rule.label;
    }
  }
  return localizeAirportPlace(name);
}

function translateAirportNote(note: string): string {
  const normalized = note.trim().toLowerCase();
  if (normalized === "disused") return "nieczynne";
  if (normalized === "former military") return "dawne wojskowe";
  return note.trim();
}

export function localizeAirportCity(city: string | null, locale: Locale): string | null {
  if (!city || locale !== "pl") {
    return city;
  }
  return localizeAirportPlace(city);
}

function localizeAirportPlace(value: string): string {
  let result = value;
  const places = Object.keys(PLACE_PL).sort((left, right) => right.length - left.length);
  for (const place of places) {
    result = result.replace(new RegExp(`\\b${place}\\b`, "g"), PLACE_PL[place]!);
  }
  return result.replace(/\s+/g, " ").trim();
}
