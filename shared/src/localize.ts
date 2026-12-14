/**
 * Language resolution with per-field fallback for Heritage_Site content.
 *
 * The Heritage_Website presents content in a default Supported_Language of
 * Chinese ("zh", Req 9.1). When a Visitor selects an alternate language, that
 * language's value is used where present and non-empty (Req 9.2); otherwise the
 * content falls back to the default Chinese value (Req 9.3).
 *
 * `LocalizedText` co-locates all Supported_Languages in a single value, so
 * resolution is a pure, DOM-free operation over that value.
 */

import type { Locale, LocalizedText } from "./types.js";

/**
 * The keys of `T` whose values are `LocalizedText`. For `HeritageSite` this is
 * `"name" | "summary" | "description" | "history"`.
 */
export type LocalizedTextKey<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends LocalizedText
    ? LocalizedText extends NonNullable<T[K]>
      ? K
      : never
    : never;
}[keyof T];

/**
 * Resolve a `LocalizedText` value for the given locale.
 *
 * Returns the selected-language value when it is present and non-empty;
 * otherwise returns the default Chinese (`zh`) value. Because `zh` is always
 * present on a `LocalizedText`, the result is non-empty whenever `zh` is
 * non-empty (Req 9.1, 9.2, 9.3).
 *
 * @param text - The localized text carrying all Supported_Languages.
 * @param locale - The selected Supported_Language.
 * @returns The resolved string for `locale`, falling back to `zh`.
 */
export function resolveText(text: LocalizedText, locale: Locale): string {
  const selected = text[locale];
  if (selected !== undefined && selected !== "") {
    return selected;
  }
  return text.zh;
}

/**
 * Resolve a `LocalizedText`-valued field of a record for the given locale.
 *
 * This is the design's `localize.resolveField(site, field, locale)` entry
 * point: it reads `site[field]` (a `LocalizedText`) and applies the same
 * present-and-non-empty selection with fallback to Chinese (`zh`) as
 * {@link resolveText}.
 *
 * @param site - The record (e.g. a `HeritageSite`) holding localized fields.
 * @param field - The name of a `LocalizedText`-valued field on `site`.
 * @param locale - The selected Supported_Language.
 * @returns The resolved string for `site[field]` in `locale`, falling back to `zh`.
 */
export function resolveField<T, K extends LocalizedTextKey<T>>(
  site: T,
  field: K,
  locale: Locale,
): string {
  return resolveText(site[field] as LocalizedText, locale);
}
