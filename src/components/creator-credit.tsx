"use client";

import { Info, Mail } from "lucide-react";
import { FlaiMark } from "@/components/flai-mark";
import { usePanelPresence } from "@/hooks/use-drawer-presence";
import { useEdgeRail } from "@/hooks/use-edge-rail";
import { useI18n } from "@/hooks/use-i18n";

const GITHUB_URL = "https://github.com/arekbednarek93/flai";

function GithubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 3.58c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export function CreatorCredit() {
  const { t } = useI18n();
  const panelOpen = usePanelPresence();
  const rail = useEdgeRail();

  return (
    <div
      className={`sp-about-rail ${rail.open ? "is-open" : ""} ${
        panelOpen ? "max-lg:pointer-events-none max-lg:opacity-0 sp-about-rail-shifted" : ""
      }`}
      onMouseEnter={rail.onMouseEnter}
      onMouseLeave={rail.onMouseLeave}
    >
      <article
        id="developer-about"
        className="sp-panel sp-credit sp-about-rail-panel overflow-hidden text-slate-100"
        aria-label={t("createdBy")}
        hidden={!rail.open}
      >
        <header className="sp-credit-hero px-3.5 pt-3.5 pb-3">
          <p className="sp-kicker mb-2">{t("liveRadar")}</p>
          <div className="flex items-center gap-3">
            <FlaiMark className="h-12 w-12 shrink-0 drop-shadow-[0_0_16px_rgba(103,232,249,0.35)]" />
            <div className="min-w-0">
              <h2 className="text-[1.05rem] font-semibold tracking-wide text-slate-50">
                {t("creatorName")}
              </h2>
              <p className="mt-0.5 text-xs text-cyan-100/80">{t("creatorRole")}</p>
            </div>
          </div>
        </header>
        <div className="px-3.5 pb-3.5">
          <p className="text-xs leading-5 text-slate-300">{t("aboutBlurb")}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            <li className="sp-chip pointer-events-none">{t("aboutFree")}</li>
            <li className="sp-chip pointer-events-none">{t("aboutAdsb")}</li>
            <li className="sp-chip pointer-events-none">{t("aboutMap")}</li>
          </ul>
          <p className="mt-3 text-[11px] leading-4 text-slate-400">{t("aboutSources")}</p>
          <footer className="mt-3 flex flex-col gap-1.5">
            <a className="sp-credit-link" href={`mailto:${t("creatorEmail")}`}>
              <Mail aria-hidden="true" size={14} />
              {t("creatorEmail")}
            </a>
            <a className="sp-credit-link" href={GITHUB_URL} target="_blank" rel="noreferrer">
              <GithubMark />
              {t("aboutGithub")}
            </a>
          </footer>
        </div>
      </article>
      <button
        type="button"
        className="sp-legend-rail-tab sp-facts-rail-tab"
        aria-expanded={rail.open}
        aria-controls="developer-about"
        aria-label={rail.open ? t("hideAbout") : t("aboutApp")}
        onClick={rail.toggle}
      >
        <Info aria-hidden="true" size={16} />
      </button>
    </div>
  );
}
