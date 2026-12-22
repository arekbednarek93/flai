export type CountryLocale = "pl" | "en" | "de" | "uk" | "cs" | "es" | "fr" | "it";

const ISO2_PATTERN = /^[A-Z]{2}$/;

const LOCALE_TAGS: Record<CountryLocale, string> = {
  pl: "pl-PL",
  en: "en-US",
  de: "de-DE",
  uk: "uk-UA",
  cs: "cs-CZ",
  es: "es-ES",
  fr: "fr-FR",
  it: "it-IT",
};

const ISO3_TO_ISO2: Record<string, string> = {
  POL: "PL",
  DEU: "DE",
  USA: "US",
  GBR: "GB",
  CZE: "CZ",
  UKR: "UA",
  TUR: "TR",
  ARE: "AE",
  NLD: "NL",
  FRA: "FR",
  ITA: "IT",
  ESP: "ES",
  CHN: "CN",
  JPN: "JP",
  KOR: "KR",
  RUS: "RU",
  CAN: "CA",
  AUS: "AU",
  BRA: "BR",
  IND: "IN",
  CHE: "CH",
  AUT: "AT",
  BEL: "BE",
  SWE: "SE",
  NOR: "NO",
  DNK: "DK",
  FIN: "FI",
  IRL: "IE",
  PRT: "PT",
  GRC: "GR",
  HUN: "HU",
  ROU: "RO",
  SVK: "SK",
  LTU: "LT",
  LVA: "LV",
  EST: "EE",
  ISR: "IL",
  SAU: "SA",
  QAT: "QA",
  SGP: "SG",
  MEX: "MX",
  ZAF: "ZA",
  NZL: "NZ",
};

const NAME_ALIASES: Record<string, string> = {
  uk: "GB",
  "great britain": "GB",
  britain: "GB",
  england: "GB",
  usa: "US",
  "united states of america": "US",
  america: "US",
  holland: "NL",
  "czech republic": "CZ",
  czechia: "CZ",
  turkey: "TR",
  türkiye: "TR",
  russia: "RU",
  "south korea": "KR",
  "north korea": "KP",
  uae: "AE",
  "ivory coast": "CI",
  vatican: "VA",
  "vatican city": "VA",
  macedonia: "MK",
  swaziland: "SZ",
  burma: "MM",
  "east timor": "TL",
  "cape verde": "CV",
  "hong kong": "HK",
  taiwan: "TW",
};

const ISO2_CODES = [
  "AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ",
  "BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ",
  "CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ",
  "DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR",
  "GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY",
  "HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP",
  "KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY",
  "MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ",
  "NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY",
  "QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ",
  "TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ",
  "UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW",
];

const NAME_TO_ISO = buildNameIndex();

function buildNameIndex(): Map<string, string> {
  const index = new Map<string, string>();
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  const polish = new Intl.DisplayNames(["pl"], { type: "region" });
  for (const code of ISO2_CODES) {
    index.set(code.toLowerCase(), code);
    const enName = english.of(code);
    const plName = polish.of(code);
    if (enName) index.set(enName.toLowerCase(), code);
    if (plName) index.set(plName.toLowerCase(), code);
  }
  for (const [alias, code] of Object.entries(NAME_ALIASES)) {
    index.set(alias, code);
  }
  return index;
}

export function resolveCountryCode(value: string | null | undefined): string | null {
  const raw = value?.trim();
  if (!raw) {
    return null;
  }
  const upper = raw.toUpperCase();
  if (ISO2_PATTERN.test(upper)) {
    return upper === "UK" ? "GB" : upper;
  }
  if (ISO3_TO_ISO2[upper]) {
    return ISO3_TO_ISO2[upper]!;
  }
  return NAME_TO_ISO.get(raw.toLowerCase()) ?? null;
}

export function localizedCountryName(code: string, locale: CountryLocale): string {
  try {
    return new Intl.DisplayNames([LOCALE_TAGS[locale]], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function formatLocalizedCountry(
  value: string | null | undefined,
  locale: CountryLocale,
  isoCode: string | null = null,
): string {
  const code = resolveCountryCode(isoCode) ?? resolveCountryCode(value);
  if (code) {
    return localizedCountryName(code, locale);
  }
  return value?.trim() || "—";
}
