import { findCountryAt, type CountryCollection } from "@/lib/country-geo";
import type { Aircraft } from "@/types/flight";

export const EU_COUNTRY_ISO = new Set([
  "AT",
  "BE",
  "BG",
  "CY",
  "CZ",
  "DE",
  "DK",
  "EE",
  "ES",
  "FI",
  "FR",
  "GR",
  "HR",
  "HU",
  "IE",
  "IT",
  "LT",
  "LU",
  "LV",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SE",
  "SI",
  "SK",
]);

export interface WorldSkyCounts {
  worldAirborne: number;
  worldTracked: number;
  euAirborne: number;
  euTracked: number;
}

export function isEuCountry(iso: string | null | undefined): boolean {
  return Boolean(iso && EU_COUNTRY_ISO.has(iso.toUpperCase()));
}

export function countWorldSky(
  aircraft: Aircraft[],
  countries: CountryCollection,
): WorldSkyCounts {
  const euCountries: CountryCollection = {
    type: "FeatureCollection",
    features: countries.features.filter((feature) => isEuCountry(feature.properties.iso)),
  };

  let worldAirborne = 0;
  let euAirborne = 0;
  let euTracked = 0;

  for (const item of aircraft) {
    if (!item.onGround) {
      worldAirborne += 1;
    }
    const country = findCountryAt(euCountries, item.lat, item.lon);
    if (!country) {
      continue;
    }
    euTracked += 1;
    if (!item.onGround) {
      euAirborne += 1;
    }
  }

  return {
    worldAirborne,
    worldTracked: aircraft.length,
    euAirborne,
    euTracked,
  };
}
