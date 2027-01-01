import type { CSSProperties } from "react";
import type { Locale } from "@/domain/models/i18n";
import { useI18n } from "@/application/i18n/I18nContext";
import { Link } from "react-router-dom";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { BrandMark } from "@/shared/ui/BrandMark";
import { AppGuide } from "@/app/layout/AppGuide";
import { playUiSound, warmUiSound } from "@/shared/effects/ui-sound-cue";

const options: Array<{ value: Locale; label: string; short: string }> = [
  { value: "es", label: "Español", short: "ES" },
  { value: "en", label: "English", short: "EN" },
  { value: "ko", label: "한국어", short: "한" },
];

export function LanguageSwitcher() {
  const { locale, setLocale, copy } = useI18n();
  const active = Math.max(0, options.findIndex((option) => option.value === locale));

  return (
    <div className="app-toolbar">
      <Link className="mobile-brand" to="/" aria-label="LearnV">
        <span className="mobile-brand__mark" aria-hidden="true"><BrandMark /></span>
        <strong>LearnV</strong>
      </Link>
      <div className="app-toolbar__controls">
        <div className="language-switcher" role="group" aria-label={copy.app.languageLabel} style={{ "--lang-index": active } as CSSProperties}>
          {/* One sticker for the group, in the journal cursor's style: it slides to the chosen language. */}
          <span className="language-switcher__seal" aria-hidden="true" />
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={locale === option.value ? "language-option language-option--active" : "language-option"}
              aria-pressed={locale === option.value}
              aria-label={`${option.short} ${option.label}`}
              onPointerEnter={warmUiSound}
              onFocus={warmUiSound}
              // The seal stamps the new language with its own note (ui-sounds.ts); the current one stays quiet.
              onClick={() => {
                if (option.value !== locale) playUiSound(`language-${option.value}`);
                setLocale(option.value);
              }}
            >
              <span>{option.short}</span>
              <small>{option.label}</small>
            </button>
          ))}
        </div>
        <ThemeToggle compact />
        <AppGuide />
      </div>
    </div>
  );
}
