import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { AppIcon } from "@/shared/ui/AppIcon";

// The guide window and its styles load on first use (Phase 9.6); pointing at or focusing the
// button starts the download so the window usually opens without a wait.
const loadDialog = () => import("./AppGuideDialog");
const AppGuideDialog = lazy(() => loadDialog().then((module) => ({ default: module.AppGuideDialog })));

export function AppGuide() {
  const { copy } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <>
      <button ref={triggerRef} className="app-guide-trigger" type="button" aria-label={copy.guide.open} aria-haspopup="dialog" aria-expanded={open}
        onPointerEnter={() => void loadDialog()} onFocus={() => void loadDialog()} onClick={() => setOpen(true)}>
        <AppIcon name="help" duo />
      </button>
      {open && <Suspense fallback={null}><AppGuideDialog onClose={() => setOpen(false)} returnFocusRef={triggerRef} /></Suspense>}
    </>
  );
}
