/**
 * Slug generation, validation, and slug-preserving content updates for
 * Heritage_Site records.
 *
 * A valid Site_Slug matches `^[a-z0-9]+(?:-[a-z0-9]+)*$`: lowercase
 * alphanumerics separated by single hyphens, with no leading, trailing, or
 * doubled hyphens (see design "Slug rules"). The slug is assigned once at
 * creation and is never rewritten on update (Req 2.3).
 */

import type { HeritageSite } from "./types.js";

/** Matches a valid Site_Slug: lowercase alphanumerics joined by single hyphens. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Produce a stable, URL-safe slug from an arbitrary name.
 *
 * Steps:
 * 1. Unicode-normalize (NFKD) and strip combining diacritics so accented
 *    Latin characters transliterate to their base form (e.g. "é" -> "e").
 * 2. Lowercase.
 * 3. Replace every run of non-`[a-z0-9]` characters with a single hyphen.
 * 4. Trim leading and trailing hyphens.
 *
 * The result is either the empty string (when the input contains no
 * alphanumeric characters after normalization) or a string satisfying
 * {@link isValidSlug}.
 */
export function makeSlug(name: string): string {
  return name
    .normalize("NFKD")
    // Remove combining diacritical marks left behind by NFKD decomposition.
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    // Collapse any run of non-alphanumeric characters into a single hyphen.
    .replace(/[^a-z0-9]+/g, "-")
    // Trim leading/trailing hyphens.
    .replace(/^-+|-+$/g, "");
}

/**
 * Return true when `s` is a valid Site_Slug.
 *
 * A valid slug is a non-empty string of lowercase alphanumerics separated by
 * single hyphens, with no leading, trailing, or consecutive hyphens.
 */
export function isValidSlug(s: string): boolean {
  return SLUG_PATTERN.test(s);
}

/**
 * A content update for a Heritage_Site. The `slug` and `_id` are intentionally
 * excluded: the slug is stable across updates (Req 2.3) and the internal id is
 * never rewritten.
 */
export type HeritageSiteUpdate = Partial<Omit<HeritageSite, "slug" | "_id">>;

/**
 * Apply a content update to a Heritage_Site, returning a new record.
 *
 * The `slug` (and `_id`) of the returned record always equals that of the
 * input record: content updates never rewrite the slug (Req 2.3). Even if a
 * caller smuggles a `slug` through an untyped update object, the original slug
 * is preserved.
 */
export function applySiteUpdate(
  site: HeritageSite,
  update: HeritageSiteUpdate,
): HeritageSite {
  return {
    ...site,
    ...update,
    // Preserve the identity fields regardless of update contents.
    _id: site._id,
    slug: site.slug,
  };
}
