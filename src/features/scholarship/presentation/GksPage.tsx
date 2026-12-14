import "@/styles/routes/gks-page.css";
import { lazy, Suspense, useEffect, useState } from "react";
import { useGksRadar } from "@/application/controllers/useGksRadar";
import { radarFreshness } from "@/domain/models/gks-radar";
import { useI18n } from "@/application/i18n/I18nContext";
import { currentCycle, gksCertifications, keyFacts, sources, targetPrograms } from "@/infrastructure/data/gks-2026";
import { gksFeedbackVideos } from "@/infrastructure/data/gks-feedback-videos";
import { SourceLink } from "@/shared/ui/SourceLink";
import { LiteYouTube } from "@/shared/ui/LiteYouTube";
import { StatusBadge } from "@/shared/ui/StatusBadge";
import { Link } from "react-router-dom";
import { BrandMark } from "@/shared/ui/BrandMark";
import { SceneArt } from "@/shared/ui/SceneArt";
import { CulturalGuideEntry } from "./CulturalGuideEntry";
import { ScholarshipLifeEntry } from "./ScholarshipLifeEntry";
import { GksCycleTimeline } from "./GksCycleTimeline";
import { RadarSourceStatus } from "./RadarSourceStatus";
import { gksProfileCopy } from "@/infrastructure/i18n/gks-profile-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LoadingSkeleton } from "@/shared/ui/LoadingSkeleton";
const CertificationOpportunityCatalog = lazy(() => import("./CertificationOpportunityCatalog").then((module) => ({ default: module.CertificationOpportunityCatalog })));
// Story 80: certifications that add points now; its own chunk, with the catalog and the rules.
const CertificationNotices = lazy(() => import("./CertificationNotices").then((module) => ({ default: module.CertificationNotices })).catch(() => ({ default: () => null })));

const dateLocales = { es: "es-ES", en: "en-GB", ko: "ko-KR" } as const;

export function GksPage() {
  const { locale, copy } = useI18n();
  const radar = useGksRadar();
  const [videoIndex, setVideoIndex] = useState(0);
  const [certificationsOpen, setCertificationsOpen] = useState(false);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [eligibilityOpen, setEligibilityOpen] = useState(false);
  useEffect(() => {
    const openHashTarget = () => {
      if (window.location.hash === "#gks-certifications") setCertificationsOpen(true);
      if (window.location.hash === "#gks-details" || window.location.hash === "#gks-eligibility") setEligibilityOpen(true);
    };
    openHashTarget();
    window.addEventListener("hashchange", openHashTarget);
    return () => window.removeEventListener("hashchange", openHashTarget);
  }, []);
  useEffect(() => {
    const hash = window.location.hash;
    if (!["#gks-certifications", "#gks-details", "#gks-eligibility"].includes(hash)) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start", behavior: "auto" }));
    return () => cancelAnimationFrame(frame);
  }, [certificationsOpen, eligibilityOpen]);
  const [titleLineOne, titleLineTwo] = copy.gks.title.split("\n");
  const radarCopy = gksProfileCopy[locale].radar;
  const onlineSources = radar.sourceChecks.filter((source) => source.ok).length;
  const changedSources = radar.sourceChecks.filter((source) => source.changed);
  const checkedAt = new Intl.DateTimeFormat(dateLocales[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(radar.checkedAt));
  const latestSource = sources.find((source) => source.id === "study-in-korea-2027");
  const spainSource = sources.find((source) => source.id === "spain-embassy-notices");
  const callSourceUrl = latestSource?.url ?? radar.sourceChecks.find((source) => source.detectsCall)?.url;
  const freshness = radarFreshness(radar.checkedAt);
  const callIsPublished = currentCycle.status === "published";
  const hasUnreviewedCall = radar.callDetected && !callIsPublished;
  const selectedVideo = gksFeedbackVideos[videoIndex];
  const selectedVideoCopy = copy.gks.videoItems[selectedVideo.id];
  const moveVideo = (direction: number) => setVideoIndex((current) => (
    current + direction + gksFeedbackVideos.length
  ) % gksFeedbackVideos.length);

  return (
    <div className="page page--gks-radar" data-visual-pending={radar.isLoading ? "true" : undefined}>
      <header className="page-header page-header--gks story-masthead">
        <div className="story-masthead__copy">
          <span className="sticker sticker--pink">{copy.gks.sticker}</span>
          <h1>{titleLineOne}<br />{titleLineTwo}</h1>
          <p>{copy.gks.intro}</p>
          <div className="tulip-mark" aria-hidden="true"><BrandMark showLetter={false} /></div>
        </div>
        <div className="story-masthead__art"><SceneArt scene="journey" eager /><span aria-hidden="true">GKS / 02</span></div>
      </header>

      <section className="gks-daily-radar" aria-labelledby="daily-radar-title">
        <div className="gks-daily-radar__topline">
          <span className={`live-pill${freshness.stale ? " live-pill--stale" : ""}`}><i />{freshness.stale ? copy.gks.dailyStale : copy.gks.dailyLive}</span>
          <span>{copy.gks.dailyChecked} · {checkedAt}</span>
        </div>

        {freshness.stale && (
          <p className="gks-stale-notice" role="status">
            {copy.gks.dailyStaleText.replace("{days}", String(freshness.daysAgo ?? "?"))}
          </p>
        )}

        <div className="gks-daily-radar__heading">
          <div>
            <span className="eyebrow">{copy.gks.dailyKicker}</span>
            <h2 id="daily-radar-title">{copy.gks.dailyTitle}</h2>
          </div>
          <div className={`radar-signal${hasUnreviewedCall ? " radar-signal--alert" : ""}`} aria-hidden="true">
            <span>{hasUnreviewedCall ? "!" : <AppIcon name="check" className="app-icon--glyph" />}</span>
          </div>
        </div>

        <article className={`gks-priority gks-priority--main${hasUnreviewedCall ? " gks-priority--alert" : ""}`}>
          <span>{copy.gks.callLabel}</span>
          <strong>{currentCycle.target} · {callIsPublished ? copy.gks.callPublished : hasUnreviewedCall ? copy.gks.callDetected : copy.gks.callPending}</strong>
          <p>{hasUnreviewedCall ? copy.gks.callDetectedText : copy.gks.latestUpdateText}</p>
          {callSourceUrl && <a href={callSourceUrl} target="_blank" rel="noreferrer">{copy.gks.openOfficial}<span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></a>}
        </article>

        <div className="gks-priority-grid">
          <article className="gks-priority">
            <span>{copy.gks.spainLabel}</span>
            <strong>{copy.gks.spainTitle}</strong>
            <p>{copy.gks.spainText}</p>
            {spainSource && <a href={spainSource.url} target="_blank" rel="noreferrer">{copy.gks.openOfficial}<span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></a>}
          </article>
        </div>

        {changedSources.length > 0 && (
          <div className="gks-change-alert" role="alert">
            <strong>{copy.gks.changeDetected}</strong>
            <span>{copy.gks.changeDetectedText}</span>
          </div>
        )}

        <div className="gks-daily-radar__footer">
          <span><b>{onlineSources}/{radar.sourceChecks.length}</b>{copy.gks.sourcesOnline}</span>
          <span><b>{freshness.stale ? "—" : "24 h"}</b>{copy.gks.refreshFrequency}</span>
          <span><b>{copy.gks.referenceYear}</b>{copy.gks.referenceOnly}</span>
        </div>

        <details className="gks-disclosure">
          <summary><span>{radarCopy.sourcesTitle}</span><i aria-hidden="true">＋</i></summary>
          <div className="gks-disclosure__content">
            <RadarSourceStatus checks={radar.sourceChecks} checkedAt={checkedAt} />
          </div>
        </details>
      </section>

      <Suspense fallback={<div data-visual-pending="true" style={{ minHeight: 240 }} aria-hidden="true" />}><CertificationNotices /></Suspense>

      <section className="gks-cycle" aria-label={gksProfileCopy[locale].cycle.timelineTitle}>
        <GksCycleTimeline />
      </section>

      <section className="gks-pathway" aria-labelledby="gks-pathway-title">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{copy.gks.detailsKicker}</span>
            <h2 id="gks-pathway-title">{copy.gks.detailsTitle}</h2>
          </div>
        </div>
        <p className="section-intro">{copy.gks.intro}</p>
        <ol>
          <li>
            <a href="#gks-details" onClick={() => setEligibilityOpen(true)}>
              <b>01</b>
              <span><strong>{copy.gks.eligibilitySummary}</strong><small>{copy.gks.eligibilityRules[0]}</small></span>
              <i aria-hidden="true"><AppIcon name="arrow-down" className="app-icon--glyph" /></i>
            </a>
          </li>
          <li>
            <Link to="/checklist">
              <b>02</b>
              <span><strong>{copy.nav.documents}</strong><small>{copy.gks.nextActionText}</small></span>
              <i aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></i>
            </Link>
          </li>
          <li>
            <a href="#gks-certifications" onClick={() => setCertificationsOpen(true)}>
              <b>03</b>
              <span><strong>{copy.gks.certificationsSummary}</strong><small>{copy.gks.certifications.intro}</small></span>
              <i aria-hidden="true"><AppIcon name="arrow-down" className="app-icon--glyph" /></i>
            </a>
          </li>
        </ol>
      </section>

      <section className="gks-details" id="gks-details" aria-labelledby="gks-details-title">
        <div className="section-heading">
          <div><span className="eyebrow">{copy.gks.detailsKicker}</span><h2 id="gks-details-title">{copy.gks.eligibilitySummary}</h2></div>
        </div>

        <details className="gks-disclosure" id="gks-eligibility" open={eligibilityOpen} onToggle={(event) => setEligibilityOpen(event.currentTarget.open)}>
          <summary><span><b>01</b>{copy.gks.eligibilitySummary}</span><i aria-hidden="true">＋</i></summary>
          <div className="gks-disclosure__content"><ol className="rule-list">{copy.gks.eligibilityRules.map((rule, index) => <li key={rule}><span>{index + 1}</span><p>{rule}</p></li>)}</ol></div>
        </details>

        <details className="gks-disclosure">
          <summary><span><b>02</b>{copy.gks.factsSummary}</span><i aria-hidden="true">＋</i></summary>
          <div className="gks-disclosure__content gks-fact-list">
            {keyFacts.map((fact) => {
              const factCopy = copy.gks.facts[fact.id as keyof typeof copy.gks.facts];
              return (
                <article key={fact.id}>
                  <span className="fact-icon" aria-hidden="true">{fact.icon}</span>
                  <div><small>{factCopy.label}</small><strong>{fact.value}</strong><p>{factCopy.detail}</p><SourceLink sourceId={fact.sourceId} /></div>
                  <StatusBadge status={fact.status} />
                </article>
              );
            })}
          </div>
        </details>

        <details className="gks-disclosure">
          <summary><span><b>03</b>{copy.gks.programsSummary}</span><i aria-hidden="true">＋</i></summary>
          <div className="gks-disclosure__content">
            <p className="section-intro">{copy.gks.programsIntro}</p>
            <div className="gks-program-list">
              {targetPrograms.map((program) => {
                const programCopy = copy.gks.programTargets[program.id];
                return <article className={`gks-program-row program-card--${program.tone}`} key={program.id}><span aria-hidden="true">▰</span><div><strong>{programCopy.title}</strong><small>{programCopy.detail}</small></div><i>{copy.gks.programCategories[program.category]}</i></article>;
              })}
            </div>
          </div>
        </details>

        <details className="gks-disclosure">
          <summary><span><b>04</b>{copy.gks.sourcesSummary}</span><i aria-hidden="true">＋</i></summary>
          <div className="gks-disclosure__content">
            <p className="section-intro">{copy.gks.sourcesIntro}</p>
            <p className="section-intro">{radarCopy.kinds}</p>
            <div className="source-list source-list--compact">{sources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.id}><span><strong>{source.title}</strong><small>{source.organization}</small></span><span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></a>)}</div>
          </div>
        </details>
      </section>

      <CulturalGuideEntry />
      <ScholarshipLifeEntry />

      <details
        className="gks-progressive-stage gks-certifications-stage"
        id="gks-certifications"
        open={certificationsOpen}
        onToggle={(event) => setCertificationsOpen(event.currentTarget.open)}
      >
        <summary className="gks-progressive-stage__summary">
          <div>
            <span className="eyebrow">{copy.gks.certifications.kicker}</span>
            <strong id="gks-certifications-title">{copy.gks.certifications.title}</strong>
            <p>{copy.gks.certifications.intro}</p>
          </div>
          <span><b>GKS-U 2027</b><i aria-hidden="true">＋</i></span>
        </summary>

        {certificationsOpen && <section className="gks-certifications" aria-labelledby="gks-certifications-title">
          <div className="gks-certification-grid">
          {gksCertifications.map((certificate) => {
            const certificateCopy = copy.gks.certifications.items[certificate.id];
            const studyPath = certificate.id === "topik"
              ? "/study/korean"
              : certificate.id === "toefl" || certificate.id === "ielts"
                ? "/study/english"
                : null;

            return (
              <article className={`gks-certification-card gks-certification-card--${certificate.priority}`} key={certificate.id}>
                <header>
                  <span className="gks-certification-card__icon" aria-hidden="true">{certificate.icon}</span>
                  <div>
                    <small>{certificateCopy.subtitle}</small>
                    <h3>{certificateCopy.title}</h3>
                  </div>
                  <span className="gks-certification-card__priority">
                    {copy.gks.certifications.priorityLabel} · {copy.gks.certifications.priorities[certificate.priority]}
                  </span>
                </header>

                <p>{certificateCopy.text}</p>

                {certificate.scoreBands.length > 0 && (
                  <div className="gks-certification-bands" aria-label={copy.gks.certifications.languageWeight}>
                    {certificate.scoreBands.map((band) => (
                      <span key={`${certificate.id}-${band.score}`}>
                        <b>{band.score}</b>
                        <i>{band.weight}</i>
                      </span>
                    ))}
                  </div>
                )}

                <div className="gks-certification-card__note">{certificateCopy.note}</div>
                <footer>
                  <SourceLink sourceId={certificate.sourceId} />
                  {studyPath && (
                    <Link to={studyPath}>
                      {certificate.id === "topik" ? copy.gks.certifications.prepareKorean : copy.gks.certifications.prepareEnglish}
                      <span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span>
                    </Link>
                  )}
                </footer>
              </article>
            );
          })}
          </div>

          <div className="gks-certifications__notes">
            <p><strong>50%</strong>{copy.gks.certifications.noScore}</p>
            <p>{copy.gks.certifications.bandLegend}</p>
            <p>{copy.gks.certifications.bestOnly}</p>
            <p>{copy.gks.certifications.validity}</p>
          </div>

          <Suspense fallback={<LoadingSkeleton label={copy.common.loadingContent} lines={4} />}><CertificationOpportunityCatalog /></Suspense>
        </section>}
      </details>

      <details
        className="gks-progressive-stage gks-guidance-stage"
        open={guidanceOpen}
        onToggle={(event) => setGuidanceOpen(event.currentTarget.open)}
      >
        <summary className="gks-progressive-stage__summary">
          <div>
            <span className="eyebrow">{copy.gks.videoKicker}</span>
            <strong id="gks-video-title">{copy.gks.videoTitle}</strong>
            <p>{copy.gks.videoIntro}</p>
          </div>
          <span><b>{videoIndex + 1} / {gksFeedbackVideos.length}</b><i aria-hidden="true">＋</i></span>
        </summary>

        {guidanceOpen && <section className="gks-video-slider" aria-labelledby="gks-video-title">
          <article
            className="gks-video-slide"
            id="gks-video-panel"
            role="tabpanel"
            aria-labelledby={`gks-video-tab-${selectedVideo.id}`}
            key={selectedVideo.id}
          >
            <div className="gks-video-slide__frame">
              <LiteYouTube videoId={selectedVideo.videoId} title={selectedVideoCopy.title} />
            </div>
            <div className="gks-video-slide__copy">
              <span>{selectedVideoCopy.badge}</span>
              <h3>{selectedVideoCopy.title}</h3>
              <small>{selectedVideo.creator}</small>
              <p>{selectedVideoCopy.text}</p>
              <a href={selectedVideo.sourceUrl} target="_blank" rel="noreferrer">{copy.gks.openVideo}<span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></a>
              {selectedVideo.referenceUrl && <a href={selectedVideo.referenceUrl} target="_blank" rel="noreferrer">{copy.gks.verifyVideoSource}<span aria-hidden="true"><AppIcon name="external" className="app-icon--glyph" /></span></a>}
            </div>
        </article>

        <div className="gks-video-slider__controls">
          <button type="button" onClick={() => moveVideo(-1)} aria-label={copy.gks.previousVideo}><AppIcon name="arrow-left" className="app-icon--glyph" /></button>
          <div className="gks-video-tabs" role="tablist" aria-label={copy.gks.chooseVideo}>
            {gksFeedbackVideos.map((video, index) => (
              <button
                id={`gks-video-tab-${video.id}`}
                type="button"
                role="tab"
                aria-selected={videoIndex === index}
                aria-controls="gks-video-panel"
                aria-label={`${index + 1}. ${copy.gks.videoItems[video.id].title}`}
                onClick={() => setVideoIndex(index)}
                key={video.id}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => moveVideo(1)} aria-label={copy.gks.nextVideo}><AppIcon name="arrow-right" className="app-icon--glyph" /></button>
        </div>

          <p className="gks-video-slider__notice">{copy.gks.videoNotice} {spainSource && <a href={spainSource.url} target="_blank" rel="noreferrer">{copy.gks.verifySpain} <AppIcon name="external" className="app-icon--glyph" /></a>}</p>
        </section>}
      </details>
    </div>
  );
}
