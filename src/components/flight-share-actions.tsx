"use client";

import { useState, useSyncExternalStore } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { flightSharePath, normalizeFlightQuery } from "@/lib/flight-query";
import { readMyFlight, writeMyFlight } from "@/lib/my-flight";

interface FlightShareActionsProps {
  flightQuery: string | null;
}

export function FlightShareActions({ flightQuery }: FlightShareActionsProps) {
  const { t } = useI18n();
  const query = normalizeFlightQuery(flightQuery);
  const savedFlight = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("flai:my-flight", onStoreChange);
      return () => window.removeEventListener("flai:my-flight", onStoreChange);
    },
    readMyFlight,
    () => null,
  );
  const mine = Boolean(query && savedFlight === query);
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");

  if (!query) {
    return null;
  }

  const share = async () => {
    const url = `${window.location.origin}${flightSharePath(query)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t("shareFlightTitle"), url });
        setShareState("idle");
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch {
      setShareState("failed");
    }
  };

  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <button
        type="button"
        className={`sp-btn ${mine ? "sp-btn-primary" : ""}`}
        aria-pressed={mine}
        onClick={() => {
          const next = !mine;
          writeMyFlight(next ? query : null);
        }}
      >
        {mine ? t("myFlightSaved") : t("markMyFlight")}
      </button>
      <button type="button" className="sp-btn" onClick={() => void share()}>
        {shareState === "copied" ? t("flightLinkCopied") : t("shareFlight")}
      </button>
      {shareState === "failed" ? (
        <p className="col-span-2 text-xs text-rose-300">{t("flightShareFailed")}</p>
      ) : null}
    </div>
  );
}
