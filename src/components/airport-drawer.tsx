"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { UnitValue } from "@/components/unit-value";
import { useDrawerPresence } from "@/hooks/use-drawer-presence";
import { useI18n } from "@/hooks/use-i18n";
import { localizeAirportCity, localizeAirportName } from "@/lib/airport-i18n";
import type { MapAirport } from "@/lib/airports";
import { haversineNm } from "@/lib/geo";
import { formatCountryName } from "@/lib/i18n";
import { formatAltitude, formatCoord, formatDistanceNm } from "@/lib/units";
import { useRadarStore } from "@/store/radar-store";

interface AirportDrawerProps {
  airport: MapAirport | null;
  open: boolean;
}

function sizeLabel(
  size: MapAirport["size"],
  t: (key: "airportSizeLarge" | "airportSizeMedium" | "airportSizeSmall") => string,
): string {
  if (size === "medium") return t("airportSizeMedium");
  if (size === "small") return t("airportSizeSmall");
  return t("airportSizeLarge");
}

export function AirportDrawer({ airport, open }: AirportDrawerProps) {
  const { locale, t } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const visibleAirport = airport;
  const { present, closing } = useDrawerPresence(open && Boolean(visibleAirport));
  const units = useRadarStore((state) => state.units);
  const viewport = useRadarStore((state) => state.viewport);
  const userLocation = useRadarStore((state) => state.userLocation);
  const closeAirportDetails = useRadarStore((state) => state.closeAirportDetails);

  useEffect(() => {
    if (!open || !visibleAirport) {
      return;
    }
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAirportDetails();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, visibleAirport, closeAirportDetails]);

  if (!present || !visibleAirport) {
    return null;
  }

  const origin = userLocation ?? { lat: viewport.lat, lon: viewport.lon };
  const distanceNm = haversineNm(origin.lat, origin.lon, visibleAirport.lat, visibleAirport.lon);
  const codes = [visibleAirport.iata, visibleAirport.icao].filter(Boolean).join(" · ");

  return (
    <aside
      className="sp-panel sp-drawer sp-scroll absolute inset-x-0 bottom-[calc(0.75rem+var(--sp-safe-bottom))] z-30 max-h-[min(62dvh,calc(100dvh-8rem))] overflow-y-auto rounded-t-[1.4rem] p-4 lg:top-4 lg:right-4 lg:bottom-4 lg:left-auto lg:max-h-none lg:w-[380px] lg:rounded-[1.4rem]"
      aria-labelledby="airport-title"
      data-closing={closing ? "true" : "false"}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="sp-kicker">{t("selectedAirport")}</p>
          <h2 id="airport-title" className="mt-1 text-2xl font-semibold tracking-wide text-white">
            {localizeAirportName(visibleAirport.name, locale, visibleAirport.icao)}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {codes}
            {visibleAirport.city
              ? ` · ${localizeAirportCity(visibleAirport.city, locale)}`
              : ""}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="sp-icon-btn rounded-full"
          aria-label={t("closeAirportDetails")}
          onClick={() => closeAirportDetails()}
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>

      <section className="sp-section">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="sp-metric">
            <dt>{t("airportIata")}</dt>
            <dd className="font-mono">{visibleAirport.iata ?? "—"}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("airportIcao")}</dt>
            <dd className="font-mono">{visibleAirport.icao}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("status")}</dt>
            <dd>{visibleAirport.kind === "military" ? t("airportMilitary") : t("airportCivilian")}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("airportSize")}</dt>
            <dd>{sizeLabel(visibleAirport.size, t)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("elevation")}</dt>
            <dd>
              <UnitValue>{formatAltitude(visibleAirport.elevationFt, units, locale)}</UnitValue>
            </dd>
          </div>
          <div className="sp-metric">
            <dt>{t("country")}</dt>
            <dd>{formatCountryName(visibleAirport.country, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("latitude")}</dt>
            <dd className="font-mono">{formatCoord(visibleAirport.lat, 4, locale)}</dd>
          </div>
          <div className="sp-metric">
            <dt>{t("longitude")}</dt>
            <dd className="font-mono">{formatCoord(visibleAirport.lon, 4, locale)}</dd>
          </div>
          <div className="sp-metric col-span-2">
            <dt>{userLocation ? t("distanceFromLocation") : t("distanceFromCenter")}</dt>
            <dd>
              <UnitValue>{formatDistanceNm(distanceNm, units, locale)}</UnitValue>
            </dd>
          </div>
        </dl>
      </section>

      {visibleAirport.homeUrl || visibleAirport.wikipediaUrl ? (
        <div className="mt-3 flex flex-col gap-2">
          {visibleAirport.homeUrl ? (
            <a className="sp-btn w-full" href={visibleAirport.homeUrl} target="_blank" rel="noreferrer">
              {t("airportWebsite")}
            </a>
          ) : null}
          {visibleAirport.wikipediaUrl ? (
            <a className="sp-btn w-full" href={visibleAirport.wikipediaUrl} target="_blank" rel="noreferrer">
              {t("wikipedia")}
            </a>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}
