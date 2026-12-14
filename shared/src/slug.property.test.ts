import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { makeSlug, isValidSlug, applySiteUpdate } from "./index.js";
import type { HeritageSite, HeritageSiteUpdate } from "./index.js";

/**
 * Property-based test for Property 4 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 4: Slug uniqueness and stability
 *
 * For any collection of Heritage_Site records, all `slug` values SHALL be
 * unique; and for any Heritage_Site and any content update that does not target
 * the slug, the `slug` after the update SHALL equal the `slug` before the
 * update.
 *
 * Validates: Requirements 2.3
 */

// --- Generators ---------------------------------------------------------

/** LocalizedText with `zh` always present and `en` sometimes absent. */
const localizedTextArb: fc.Arbitrary<{ zh: string; en?: string }> = fc.record(
  {
    zh: fc.string(),
    en: fc.string(),
  },
  { requiredKeys: ["zh"] },
);

const geoLocationArb = fc.record(
  {
    lat: fc.double({ min: -90, max: 90, noNaN: true }),
    lng: fc.double({ min: -180, max: 180, noNaN: true }),
    placeName: localizedTextArb,
  },
  { requiredKeys: ["lat", "lng"] },
);

const mediaRefArb = fc.record(
  {
    key: fc.string({ minLength: 1 }),
    type: fc.constantFrom("image", "audio", "video") as fc.Arbitrary<
      "image" | "audio" | "video"
    >,
    alt: localizedTextArb,
    isThumbnail: fc.boolean(),
  },
  { requiredKeys: ["key", "type"] },
);

const isoDateArb = fc
  .date({ min: new Date("2000-01-01T00:00:00.000Z"), max: new Date("2030-01-01T00:00:00.000Z") })
  .map((d) => d.toISOString());

/**
 * Build a Heritage_Site from an arbitrary "seed" name plus a collection index.
 *
 * The slug is derived from `makeSlug(name)` and disambiguated with the unique
 * collection index, modelling a correctly-constructed collection whose slugs
 * are unique by construction (see the task guidance and design "Slug rules").
 */
function buildSite(
  seed: {
    name: { zh: string; en?: string };
    summary: { zh: string; en?: string };
    description: { zh: string; en?: string };
    history: { zh: string; en?: string };
    location: { lat: number; lng: number; placeName?: { zh: string; en?: string } };
    category: string;
    media: { key: string; type: "image" | "audio" | "video"; alt?: { zh: string; en?: string }; isThumbnail?: boolean }[];
    published: boolean;
    createdAt: string;
    updatedAt: string;
  },
  index: number,
): HeritageSite {
  const base = makeSlug(seed.name.zh) || "site";
  return {
    _id: `id-${index}`,
    slug: `${base}-${index}`,
    name: seed.name,
    summary: seed.summary,
    description: seed.description,
    history: seed.history,
    location: seed.location,
    category: seed.category,
    media: seed.media,
    published: seed.published,
    createdAt: seed.createdAt,
    updatedAt: seed.updatedAt,
  };
}

const siteSeedArb = fc.record({
  name: localizedTextArb,
  summary: localizedTextArb,
  description: localizedTextArb,
  history: localizedTextArb,
  location: geoLocationArb,
  category: fc.string(),
  media: fc.array(mediaRefArb, { maxLength: 4 }),
  published: fc.boolean(),
  createdAt: isoDateArb,
  updatedAt: isoDateArb,
});

/** A collection of Heritage_Site records with unique slugs by construction. */
const siteCollectionArb: fc.Arbitrary<HeritageSite[]> = fc
  .array(siteSeedArb, { maxLength: 20 })
  .map((seeds) => seeds.map((seed, i) => buildSite(seed, i)));

/** An arbitrary content update that never targets the slug or _id. */
const updateArb: fc.Arbitrary<HeritageSiteUpdate> = fc.record(
  {
    name: localizedTextArb,
    summary: localizedTextArb,
    description: localizedTextArb,
    history: localizedTextArb,
    location: geoLocationArb,
    category: fc.string(),
    media: fc.array(mediaRefArb, { maxLength: 4 }),
    published: fc.boolean(),
    createdAt: isoDateArb,
    updatedAt: isoDateArb,
  },
  { requiredKeys: [] },
);

// --- Property -----------------------------------------------------------

describe("Property 4: Slug uniqueness and stability", () => {
  it("keeps every slug in a collection unique and preserves each slug across content updates", () => {
    fc.assert(
      fc.property(
        siteCollectionArb,
        updateArb,
        // A slug value smuggled into an untyped update must still be ignored.
        fc.string(),
        (collection, update, smuggledSlug) => {
          // 1. Uniqueness: a correctly-constructed collection has unique slugs.
          const slugs = collection.map((s) => s.slug);
          expect(new Set(slugs).size).toBe(slugs.length);
          // Every constructed slug is also a valid Site_Slug.
          for (const slug of slugs) {
            expect(isValidSlug(slug)).toBe(true);
          }

          // 2. Stability: applying any non-slug content update never changes
          //    the slug, even if a slug is smuggled through an untyped object.
          for (const site of collection) {
            const smuggled = {
              ...update,
              ...({ slug: smuggledSlug, _id: "other-id" } as Record<string, unknown>),
            } as HeritageSiteUpdate;
            const updated = applySiteUpdate(site, smuggled);
            expect(updated.slug).toBe(site.slug);
            expect(updated._id).toBe(site._id);
          }
        },
      ),
      { numRuns: 200 },
    );
  });
});
