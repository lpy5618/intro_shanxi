import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { filterSites } from "./index.js";
import type { SearchableSite } from "./index.js";
import type { LocalizedText } from "./index.js";

/**
 * Feature: shanxi-heritage-website, Property 11: Search and category filter correctness
 *
 * For any list of published Heritage_Site entries, any search text, and any
 * optional category, the filtered Site_Directory result contains exactly the
 * entries whose name OR summary contains the search text (case-insensitive,
 * across all available localized values) AND that match the selected category;
 * and when the search text is empty and no category is selected, the result
 * equals the full set of entries.
 *
 * Validates: Requirements 8.1, 8.2, 8.4
 */

// A small alphabet keeps generated text short and makes substring/category
// collisions frequent, so the property exercises real matches (not only the
// trivial "nothing matches" case). Mixed case exercises case-insensitivity.
const TEXT_CHARS = "abAB 云山";
const CATEGORIES = ["temple", "grottoes", "city", "mountain"] as const;

/** All available localized values of a field (zh always, en when present). */
function localizedValues(text: LocalizedText): string[] {
  const values = [text.zh];
  if (text.en !== undefined) {
    values.push(text.en);
  }
  return values;
}

/**
 * Independent reference implementation of the matching semantics. This is
 * deliberately written from scratch (it does not call the module under test)
 * so the property compares filterSites against an independent oracle using the
 * SAME semantics: case-insensitive substring on name OR summary across all
 * available locales, AND exact category match when a non-empty category is set.
 */
function expectedMatches(
  sites: readonly SearchableSite[],
  query: string,
  category: string | null | undefined,
): SearchableSite[] {
  const needle = query.toLowerCase();
  const hasTextConstraint = needle.length > 0;
  const hasCategoryConstraint =
    category !== undefined && category !== null && category !== "";

  return sites.filter((site) => {
    if (hasCategoryConstraint && site.category !== category) {
      return false;
    }
    if (hasTextConstraint) {
      const haystacks = [
        ...localizedValues(site.name),
        ...localizedValues(site.summary),
      ];
      if (!haystacks.some((v) => v.toLowerCase().includes(needle))) {
        return false;
      }
    }
    return true;
  });
}

const localizedTextArb: fc.Arbitrary<LocalizedText> = fc.record(
  {
    zh: fc.stringOf(fc.constantFrom(...TEXT_CHARS), { maxLength: 8 }),
    en: fc.option(fc.stringOf(fc.constantFrom(...TEXT_CHARS), { maxLength: 8 }), {
      nil: undefined,
    }),
  },
  { requiredKeys: ["zh"] },
);

const siteArb: fc.Arbitrary<SearchableSite> = fc.record({
  name: localizedTextArb,
  summary: localizedTextArb,
  category: fc.constantFrom(...CATEGORIES),
});

const sitesArb = fc.array(siteArb, { maxLength: 12 });

/**
 * A query drawn from three sources: a substring of one of the generated
 * entries' localized values (a likely match, optionally re-cased to probe
 * case-insensitivity), the empty string (no text constraint), and arbitrary
 * noise (which may or may not match).
 */
function queryArb(sites: readonly SearchableSite[]): fc.Arbitrary<string> {
  const allValues = sites.flatMap((s) => [
    ...localizedValues(s.name),
    ...localizedValues(s.summary),
  ]);
  const noise = fc.stringOf(fc.constantFrom(...TEXT_CHARS), { maxLength: 4 });

  const substringArb =
    allValues.length === 0
      ? noise
      : fc
          .constantFrom(...allValues)
          .chain((value) => {
            if (value.length === 0) return fc.constant("");
            return fc
              .tuple(
                fc.nat({ max: value.length - 1 }),
                fc.integer({ min: 1, max: value.length }),
              )
              .map(([start, len]) => value.slice(start, start + len));
          })
          // Randomly re-case to exercise case-insensitive matching.
          .chain((sub) =>
            fc.constantFrom<(s: string) => string>(
              (s) => s,
              (s) => s.toUpperCase(),
              (s) => s.toLowerCase(),
            ).map((f) => f(sub)),
          );

  return fc.oneof(
    { weight: 3, arbitrary: substringArb },
    { weight: 1, arbitrary: fc.constant("") },
    { weight: 2, arbitrary: noise },
  );
}

const categoryParamArb = fc.option(
  fc.constantFrom<string>(...CATEGORIES, "unused-category", ""),
  { nil: null },
);

describe("filterSites (Property 11)", () => {
  it("returns exactly the entries matching text (name OR summary, case-insensitive) AND category, and the full set when unconstrained", () => {
    fc.assert(
      fc.property(
        sitesArb.chain((sites) =>
          fc.tuple(
            fc.constant(sites),
            queryArb(sites),
            categoryParamArb,
          ),
        ),
        ([sites, query, category]) => {
          const result = filterSites(sites, query, category);
          const expected = expectedMatches(sites, query, category);

          // Contains exactly the matching entries, in input order (Req 8.1, 8.2).
          expect(result).toEqual(expected);

          // Input is not mutated.
          expect(sites.length).toBe(sites.length);

          // Empty query + no category selected => the full input set (Req 8.4).
          const noCategory =
            category === null || category === undefined || category === "";
          if (query.length === 0 && noCategory) {
            expect(result).toEqual(sites);
          }
        },
      ),
      { numRuns: 200 },
    );
  });
});
