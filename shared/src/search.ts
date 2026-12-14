/**
 * Search and category filtering for the Site_Directory.
 *
 * Pure logic used by the `SiteDirectory` frontend component. Kept free of any
 * DOM dependency so it can be unit- and property-tested in isolation.
 *
 * Implements Requirement 8:
 *  - 8.1: filter to entries whose name or summary contains the entered text.
 *  - 8.2: filter by category when a category is selected.
 *  - 8.4: an empty query with no category returns the full input set.
 */
import type { DirectoryItem, HeritageSite, LocalizedText } from "./types.js";

/**
 * The minimal shape `filterSites` needs from an entry: localized `name` and
 * `summary` for text matching and a `category` for category matching. Both
 * `HeritageSite` and `DirectoryItem` satisfy this, so filtering works on either.
 */
export type SearchableSite = Pick<
  HeritageSite | DirectoryItem,
  "name" | "summary" | "category"
>;

/**
 * Collects every available localized value of a {@link LocalizedText} field.
 *
 * We match against all present language values (the always-present `zh` and
 * the optional `en`) so a Visitor finds a site regardless of which language a
 * matching name/summary happens to be authored in. This aligns with
 * Requirement 8.1 ("name or summary contains the entered text").
 */
function localizedValues(text: LocalizedText): string[] {
  const values: string[] = [text.zh];
  if (text.en !== undefined) {
    values.push(text.en);
  }
  return values;
}

/**
 * True when any localized value of `name` or `summary` contains `needle`
 * as a case-insensitive substring.
 */
function matchesText(site: SearchableSite, needle: string): boolean {
  const haystacks = [
    ...localizedValues(site.name),
    ...localizedValues(site.summary),
  ];
  return haystacks.some((value) => value.toLowerCase().includes(needle));
}

/**
 * Filters a list of sites by a free-text query and an optional category.
 *
 * Matching semantics:
 *  - Text: case-insensitive substring match against the localized values of
 *    `name` OR `summary` (Req 8.1). An empty query imposes no text constraint.
 *  - Category: when a non-empty category is provided, only entries whose
 *    `category` exactly equals it are kept (Req 8.2). An `undefined`, `null`,
 *    or empty category imposes no category constraint.
 *  - When the query is empty and no category is selected, the full input set
 *    is returned unchanged (Req 8.4).
 *
 * The two constraints are combined with AND. Input order is preserved and the
 * input array is never mutated.
 *
 * @param sites    The entries to filter (typically published `DirectoryItem`s).
 * @param query    The search text; empty string means "no text constraint".
 * @param category The category to filter by; `undefined`/`null`/empty means
 *                 "no category constraint".
 * @returns A new array containing exactly the entries that satisfy both
 *          constraints, in their original order.
 */
export function filterSites<T extends SearchableSite>(
  sites: readonly T[],
  query: string,
  category?: string | null,
): T[] {
  const needle = query.toLowerCase();
  const hasTextConstraint = needle.length > 0;
  const hasCategoryConstraint = category !== undefined && category !== null && category !== "";

  return sites.filter((site) => {
    if (hasCategoryConstraint && site.category !== category) {
      return false;
    }
    if (hasTextConstraint && !matchesText(site, needle)) {
      return false;
    }
    return true;
  });
}
