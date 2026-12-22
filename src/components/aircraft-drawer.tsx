"use client";

import { LocateFixed, Plane, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { AircraftTechnicalSection } from "@/components/aircraft-technical-section";
import { AircraftTelemetrySection } from "@/components/aircraft-telemetry-section";
import { FlightRouteCard } from "@/components/flight-route-card";
import { SpeedProfile } from "@/components/speed-profile";
import { FlightShareActions } from "@/components/flight-share-actions";
import { useI18n } from "@/hooks/use-i18n";
import { useAircraftDetails } from "@/hooks/use-aircraft-details";
import { useAircraftPhoto } from "@/hooks/use-aircraft-photo";
import { useAircraftRoute } from "@/hooks/use-aircraft-route";
import { haversineNm } from "@/lib/geo";
import { formatCountryLabel } from "@/lib/i18n";
import { readFlightSearchParam } from "@/lib/my-flight";
import { withCurrentLeg } from "@/lib/route";
import { useDrawerPresence } from "@/hooks/use-drawer-presence";
import { useRadarStore } from "@/store/radar-store";
import type { Aircraft, TrackPoint } from "@/types/flight";

interface AircraftDrawerProps {
  aircraft: Aircraft | null;
  open: boolean;
  track: TrackPoint[];
}

export function AircraftDrawer({ aircraft, open, track }: AircraftDrawerProps) {
  const { locale, t } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const visibleAircraft = aircraft;
  const { present, closing } = useDrawerPresence(open && Boolean(visibleAircraft));
  const units = useRadarStore((state) => state.units);
  const viewport = useRadarStore((state) => state.viewport);
  const userLocation = useRadarStore((state) => state.userLocation);
  const followSelected = useRadarStore((state) => state.followSelected);
  const closeDetails = useRadarStore((state) => state.closeDetails);
  const setFollowSelected = useRadarStore((state) => state.setFollowSelected);
  const photoQuery = useAircraftPhoto(visibleAircraft?.hex ?? null);
  const routeQuery = useAircraftRoute(
    visibleAircraft?.callsign ?? null,
    visibleAircraft?.lat ?? null,
    visibleAircraft?.lon ?? null,
  );
  const detailsQuery = useAircraftDetails(
    visibleAircraft?.hex ?? null,
    visibleAircraft?.callsign ?? null,
  );

  useEffect(() => {
    if (!open || !visibleAircraft) {
      return;
    }
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDetails();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || panelRef.current?.contains(target)) {
        return;
      }
      if (target instanceof Element && target.closest("#radar-map, .sp-route-peek")) {
        return;
      }
      closeDetails();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, visibleAircraft, closeDetails]);

  if (!present || !visibleAircraft) {
    return null;
  }

  const origin = userLocation ?? { lat: viewport.lat, lon: viewport.lon };
  const distanceNm = haversineNm(
    origin.lat,
    origin.lon,
    visibleAircraft.lat,
    visibleAircraft.lon,
  );
  const emergency =
    visibleAircraft.squawk === "7700"
      ? t("emergency")
      : visibleAircraft.squawk === "7600"
        ? t("radioFailure")
        : visibleAircraft.squawk === "7500"
          ? t("hijack")
          : null;
  const photo = photoQuery.data?.photo;
  const details = detailsQuery.data?.details ?? null;
  const routeSource = routeQuery.data?.route ?? detailsQuery.data?.route ?? null;
  const route = routeSource
    ? withCurrentLeg(routeSource, visibleAircraft.lat, visibleAircraft.lon)
    : null;
  const operator =
    details?.operator ??
    visibleAircraft.operator ??
    route?.airlineName ??
    route?.airlineCode ??
    "—";

  return (
    <aside
      ref={panelRef}
      className="sp-panel sp-drawer sp-scroll absolute inset-x-0 bottom-[calc(0.75rem+var(--sp-safe-bottom))] z-30 max-h-[min(62dvh,calc(100dvh-8rem))] overflow-y-auto rounded-t-[1.4rem] p-4 lg:top-4 lg:right-4 lg:bottom-4 lg:left-auto lg:max-h-none lg:w-[380px] lg:rounded-[1.4rem]"
      aria-labelledby="aircraft-title"
      data-closing={closing ? "true" : "false"}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="sp-kicker">{t("selectedAircraft")}</p>
          <h2 id="aircraft-title" className="mt-1 text-2xl font-semibold tracking-wide text-white">
            {visibleAircraft.callsign ?? visibleAircraft.hex.toUpperCase()}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {visibleAircraft.registration ?? details?.registration ?? t("noRegistration")} ·{" "}
            {visibleAircraft.typeCode ?? details?.typeCode ?? t("unknownType")}
            {visibleAircraft.description || details?.typeName
              ? ` · ${visibleAircraft.description ?? details?.typeName}`
              : ""}
          </p>
        </div>
        <button
          ref={closeRef}
          type="button"
          className="sp-icon-btn rounded-full"
          aria-label={t("closeDetails")}
          onClick={() => closeDetails()}
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>

      <figure className="mb-3 overflow-hidden rounded-2xl border border-cyan-300/10 bg-slate-900">
        {photo ? (
          <>
            <a href={photo.link} target="_blank" rel="noreferrer">
              {/* Planespotters requires the browser to load the image URL unchanged. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={`${visibleAircraft.registration ?? visibleAircraft.hex} — ${t("photoBy")} ${photo.photographer}`}
                width={photo.width}
                height={photo.height}
                className="sp-media h-36 w-full object-cover sm:h-44"
              />
            </a>
            <figcaption className="px-3 py-2 text-xs text-slate-400">
              {t("photoBy")} {photo.photographer} ·{" "}
              <a className="text-cyan-300 underline" href={photo.link} target="_blank" rel="noreferrer">
                Planespotters.net
              </a>
            </figcaption>
          </>
        ) : (
          <div className="flex h-44 items-center justify-center text-slate-500">
            <Plane aria-hidden="true" size={42} />
            <span className="sr-only">{t("noPhoto")}</span>
          </div>
        )}
      </figure>

      <FlightRouteCard
        aircraft={visibleAircraft}
        route={route}
        loading={routeQuery.isFetching || detailsQuery.isFetching}
        units={units}
      />
      <SpeedProfile track={track} units={units} />
      <FlightShareActions
        flightQuery={
          readFlightSearchParam() ?? route?.callsignIata ?? visibleAircraft.callsign
        }
      />

      <AircraftTelemetrySection
        aircraft={visibleAircraft}
        units={units}
        operator={operator}
        emergency={emergency}
        distanceNm={distanceNm}
        distanceLabel={userLocation ? t("distanceFromLocation") : t("distanceFromCenter")}
      />

      {(details?.manufacturer || details?.country || details?.countryCode) && (
        <section className="sp-section mt-3">
          <p className="sp-kicker">{t("aircraft")}</p>
          <dl className="mt-2 grid grid-cols-2 gap-3 text-sm">
            <div className="sp-metric">
              <dt>{t("manufacturer")}</dt>
              <dd>{details?.manufacturer ?? "—"}</dd>
            </div>
            <div className="sp-metric">
              <dt>{t("country")}</dt>
              <dd>{formatCountryLabel(details?.country ?? null, locale, details?.countryCode)}</dd>
            </div>
          </dl>
        </section>
      )}

      <AircraftTechnicalSection aircraft={visibleAircraft} units={units} />

      <button
        type="button"
        className={`sp-btn mt-4 w-full ${followSelected ? "sp-btn-primary" : ""}`}
        aria-pressed={followSelected}
        onClick={() => setFollowSelected(!followSelected)}
      >
        <LocateFixed aria-hidden="true" size={16} />
        {followSelected ? t("unlockCamera") : t("followCamera")}
      </button>
    </aside>
  );
}
