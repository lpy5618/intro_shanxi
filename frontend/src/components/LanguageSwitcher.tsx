/**
 * LanguageSwitcher — selects the active Supported_Language for the
 * Heritage_Website (design "Frontend Components" → `LanguageSwitcher`,
 * Req 9.1–9.3).
 *
 * The component only *selects* a {@link Locale}; it does not itself localize
 * content. Consumers pass the selected locale to `localize.resolveField`
 * (from `@shanxi/shared`) to drive per-field resolution with fallback to the
 * default language, Chinese (Req 9.2, 9.3).
 *
 * ## Controlled / default behavior
 * `LanguageSwitcher` is a controlled component: pass `value` (the active
 * `Locale`) and `onChange` (invoked with the newly selected `Locale`). Because
 * the site defaults to Chinese (Req 9.1), `value` is optional — when it is
 * omitted the switcher falls back to {@link DEFAULT_LOCALE} (`"zh"`) so a
 * consumer that has not yet wired up state still renders with Chinese active.
 *
 * ## Rendering & test hooks
 * The control renders as a group of buttons — one per Supported_Language —
 * with the active locale marked via `aria-pressed`. The group is exposed as
 * `data-testid="language-switcher"` (with `role="group"`), and each option
 * carries `data-testid="language-switcher-option"` plus `data-locale` set to
 * its locale so downstream tests can select a language.
 */

import type { Locale } from "@shanxi/shared";

/** The default Supported_Language for the Heritage_Website (Req 9.1). */
export const DEFAULT_LOCALE: Locale = "zh";

/** `data-testid` for the switcher container. */
export const LANGUAGE_SWITCHER_TESTID = "language-switcher";

/** `data-testid` shared by every selectable language option. */
export const LANGUAGE_SWITCHER_OPTION_TESTID = "language-switcher-option";

/** A selectable Supported_Language and its human-readable label. */
export interface LanguageOption {
  locale: Locale;
  label: string;
}

/**
 * The Supported_Languages offered by the switcher, in display order. Chinese
 * (the default, Req 9.1) is listed first.
 */
export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { locale: "zh", label: "中文" },
  { locale: "en", label: "English" },
];

/** Props for {@link LanguageSwitcher}. */
export interface LanguageSwitcherProps {
  /**
   * The active Supported_Language. Optional: when omitted the switcher uses
   * {@link DEFAULT_LOCALE} (`"zh"`), so the default is Chinese (Req 9.1).
   */
  value?: Locale;
  /** Called with the newly selected `Locale` when the Visitor picks a language. */
  onChange: (locale: Locale) => void;
  /**
   * Optional overrides for the option labels, keyed by locale (e.g. to localize
   * the labels themselves). Missing entries fall back to {@link LANGUAGE_OPTIONS}.
   */
  labels?: Partial<Record<Locale, string>>;
  /** Optional accessible label for the group of language controls. */
  ariaLabel?: string;
}

/**
 * Render the language selection control.
 *
 * Defaults to Chinese when `value` is not provided (Req 9.1) and invokes
 * `onChange` with the chosen `Locale` (Req 9.2). Selecting a language does not
 * localize content by itself — consumers feed the selected locale into
 * `localize.resolveField` for per-field resolution and fallback (Req 9.3).
 */
export function LanguageSwitcher({
  value,
  onChange,
  labels,
  ariaLabel,
}: LanguageSwitcherProps) {
  const active: Locale = value ?? DEFAULT_LOCALE;

  return (
    <div
      className="language-switcher"
      role="group"
      aria-label={ariaLabel ?? "Language"}
      data-testid={LANGUAGE_SWITCHER_TESTID}
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = option.locale === active;
        const label = labels?.[option.locale] ?? option.label;

        return (
          <button
            key={option.locale}
            type="button"
            className={
              isActive
                ? "language-switcher__option language-switcher__option--active"
                : "language-switcher__option"
            }
            aria-pressed={isActive}
            onClick={() => onChange(option.locale)}
            data-testid={LANGUAGE_SWITCHER_OPTION_TESTID}
            data-locale={option.locale}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
