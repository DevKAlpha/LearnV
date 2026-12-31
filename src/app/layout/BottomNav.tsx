import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useModal } from "@/shared/ui/useModal";
import { isAppRouteAvailable } from "@/application/qa/qa-learning-scope";
import { createPortal } from "react-dom";
import { NavLink, useLocation } from "react-router-dom";
import { preloadAppRoute } from "@/app/routing/AppRoutes";
import {
  hasActiveWrittenSimulator,
} from "@/application/controllers/writtenSimulatorStatus";
import { useI18n } from "@/application/i18n/I18nContext";
import { emitLearnvEvent, onLearnvEvent } from "@/infrastructure/events/learnv-events";
import { AppIcon, type AppIconName } from "@/shared/ui/AppIcon";

/**
 * The page-turn cue (page-turn.ts) loads off the startup path. Hover, focus and the press warm it
 * like the routes, so the click itself plays it: Safari unlocks audio only inside the gesture.
 */
let pageTurn: typeof import("@/shared/effects/page-turn") | undefined;
const loadPageTurn = () => import("@/shared/effects/page-turn").then((module) => (pageTurn = module));
function warmPageTurn() {
  if (!pageTurn) void loadPageTurn().catch(() => undefined);
}
function turnPage() {
  if (pageTurn) pageTurn.playPageTurn();
  else void loadPageTurn().then((module) => module.playPageTurn()).catch(() => undefined);
}

/** Whether `path` lies inside the nav section that `to` opens (practice tests belong to Study). */
function inSection(to: string, path: string) {
  return path === to
    || (to !== "/" && path.startsWith(`${to}/`))
    || (to === "/study" && path.startsWith("/tests/"));
}

export function BottomNav() {
  const { copy } = useI18n();
  const location = useLocation();
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const resetDialogRef = useRef<HTMLElement>(null);
  const resetCancelRef = useRef<HTMLButtonElement>(null);
  const isWrittenSimulator = location.pathname === "/study/written-simulator";
  const [writtenSimulatorStarted, setWrittenSimulatorStarted] = useState(
    () => isWrittenSimulator && hasActiveWrittenSimulator(),
  );

  useEffect(() => {
    setPendingPath(null);
    setResetDialogOpen(false);
    setWrittenSimulatorStarted(isWrittenSimulator && hasActiveWrittenSimulator());
  }, [isWrittenSimulator, location.pathname]);

  useEffect(() => {
    return onLearnvEvent("learnv:written-state", (detail) => {
      setWrittenSimulatorStarted(isWrittenSimulator && detail?.active === true);
    });
  }, [isWrittenSimulator]);

  // Focus starts on Cancel, never on the destructive action.
  useModal({ open: resetDialogOpen, onClose: () => setResetDialogOpen(false), dialogRef: resetDialogRef, initialFocusRef: resetCancelRef });
  const items: Array<{ to: string; icon: AppIconName; label: string; end?: boolean }> = [
    { to: "/", icon: "home", label: copy.nav.home, end: true },
    { to: "/gks", icon: "scholarship", label: copy.nav.gks },
    { to: "/study", icon: "study", label: copy.nav.study },
    { to: "/checklist", icon: "checklist", label: copy.nav.documents },
    { to: "/profile", icon: "profile", label: copy.nav.profile },
  ];
  const activePath = pendingPath ?? location.pathname;
  const showReset = isWrittenSimulator && writtenSimulatorStarted;
  const visibleItems = items.filter((item) => isAppRouteAvailable(item.to) && !(showReset && item.icon === "profile"));

  return <>
    <nav
      className="bottom-nav"
      aria-label={copy.nav.mainAria}
      style={{ "--nav-item-count": visibleItems.length + Number(showReset) } as CSSProperties}
    >
      {visibleItems.map((item) => {
        const active = inSection(item.to, activePath);
        return (
          <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={`nav-item${active ? " nav-item--active" : ""}`}
          // A press that moves a few pixels (a touchpad click, a hand on the mouse) would start a
          // native link drag, which cancels the click: the page never changed and a second click
          // was needed. Nav links are never dragged.
          draggable={false}
          data-nav={item.icon}
          data-pending={pendingPath === item.to ? "true" : undefined}
          aria-current={active ? "page" : undefined}
          onFocus={() => { preloadAppRoute(item.to); warmPageTurn(); }}
          onPointerEnter={() => { preloadAppRoute(item.to); warmPageTurn(); }}
          onPointerDown={(event) => {
            if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            preloadAppRoute(item.to);
            warmPageTurn();
            setPendingPath(item.to);
          }}
          onPointerCancel={() => setPendingPath(null)}
          // The page-turn cue (page-turn.ts): only when this click opens another section. Measured
          // against the real location, not activePath: the press has already marked this item pending.
          onClick={(event) => {
            if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (!inSection(item.to, location.pathname)) turnPage();
          }}
        >
          {active && (
            <span className="nav-active-pill" />
          )}
          <span className="nav-item__motion">
            <span className="nav-symbol" aria-hidden="true"><AppIcon name={item.icon} duo /></span>
            <span className="nav-label">{item.label}</span>
          </span>
        </NavLink>
        );
      })}
      {isWrittenSimulator && writtenSimulatorStarted && (
        <button
          className="nav-item written-nav-reset"
          type="button"
          aria-label={copy.written.reset}
          aria-haspopup="dialog"
          onClick={() => setResetDialogOpen(true)}
        >
          <span className="nav-item__motion">
            <span className="nav-symbol" aria-hidden="true"><AppIcon name="refresh" className="app-icon--glyph" /></span>
            <span className="nav-label">{copy.written.reset}</span>
          </span>
        </button>
      )}
    </nav>

    {createPortal(
      resetDialogOpen ? (
          <div
            className="reset-confirm-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setResetDialogOpen(false);
            }}
          >
            <section
              ref={resetDialogRef}
              className="reset-confirm-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-dialog-title"
              aria-describedby="reset-dialog-description"
            >
              <span className="reset-confirm-dialog__icon" aria-hidden="true"><AppIcon name="refresh" className="app-icon--glyph" /></span>
              <span className="eyebrow">{copy.written.reset}</span>
              <h2 id="reset-dialog-title">{copy.written.resetDialogTitle}</h2>
              <p id="reset-dialog-description">{copy.written.resetDialogText}</p>
              <div className="reset-confirm-dialog__actions">
                <button ref={resetCancelRef} type="button" onClick={() => setResetDialogOpen(false)}>{copy.written.cancelReset}</button>
                <button
                  className="reset-confirm-dialog__accept"
                  type="button"
                  onClick={() => {
                    emitLearnvEvent("learnv:written-reset");
                    setWrittenSimulatorStarted(false);
                    setResetDialogOpen(false);
                  }}
                >{copy.written.confirmReset}</button>
              </div>
            </section>
          </div>
        ) : null,
      document.body,
    )}
  </>;
}
