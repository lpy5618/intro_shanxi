import { describe, it, expect } from "vitest";
import fc from "fast-check";
import type { HeritageSite, MediaRef, LocalizedText } from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { getSiteBySlugHandler } from "./getSiteBySlug.js";

/**
 * Feature: shanxi-heritage-website, Property 9: Existing slug returns the record
 *
 * For any published Heritage_Site present in the Content_Database, a
 * Content_API request for its Site_Slug returns HTTP 200 with a body equal to
 * that Heritage_Site record projection (the getSiteBySlug handler returns the
 * full record as-is). We drive the handler through an in-memory
 * SiteRepository that honours published-only semantics: a slug lookup returns
 * the matching published record, or null otherwise.
 *
 * Validates: Requirements 6.1, 6.2
 */

const CHARS = "abAB云山 ";
const CATEGORIES = ["temple", "grottoes", "city", "mountain"] as const;
const MEDIA_TYPES = ["image", "audio", "video"] as const;

/** LocalizedText with a guaranteed non-empty `zh` and an optional `en`. */
const localizedTextArb: fc.Arbitrary<LocalizedText> = fc.record(
  {
    zh: fc.stringOf(fc.constantFrom(...CHARS), { minLength: 1, maxLength: 12 }),
    en: fc.option(fc.stringOf(fc.constantFrom(...CHARS), { maxLength: 12 }), {
      nil: undefined,
    }),
  },
  { requiredKeys: ["zh"] },
);

const mediaRefArb: fc.Arbitrary<MediaRef> = fc.record(
  {
    key: fc.stringOf(fc.constantFrom(...CHARS, "0", "1", "/", "-"), {
      minLength: 1,
      maxLength: 16,
    }),
    type: fc.constantFrom(...MEDIA_TYPES),
    alt: fc.option(localizedTextArb, { nil: undefined }),
    isThumbnail: fc.boolean(),
  },
  { requiredKeys: ["key", "type"] },
);

/** A Heritage_Site with an arbitrary `published` flag; slug filled in later. */
function siteArb(published: boolean): fc.Arbitrary<HeritageSite> {
  return fc.record({
    _id: fc.string({ maxLength: 8 }),
    slug: fc.constant(""), // assigned deterministically after generation
    name: localizedTextArb,
    summary: localizedTextArb,
    description: localizedTextArb,
    history: localizedTextArb,
    location: fc.record({
      // Normalize negative zero to 0: JSON serialization renders -0 as "0",
      // which would otherwise break the exact `toEqual(site)` round-trip.
      lat: fc
        .double({ min: -90, max: 90, noNaN: true })
        .map((n) => (Object.is(n, -0) ? 0 : n)),
      lng: fc
        .double({ min: -180, max: 180, noNaN: true })
        .map((n) => (Object.is(n, -0) ? 0 : n)),
    }),
    category: fc.constantFrom(...CATEGORIES),
    media: fc.array(mediaRefArb, { maxLength: 6 }),
    published: fc.constant(published),
    createdAt: fc.constant("2024-01-01T00:00:00.000Z"),
    updatedAt: fc.constant("2024-01-01T00:00:00.000Z"),
  });
}

/**
 * A collection of Heritage_Site records with UNIQUE slugs. Slugs are assigned
 * after generation (`site-0`, `site-1`, ...) to guarantee uniqueness without
 * biasing the rest of the record. The collection mixes published records (the
 * subject of this property) with some unpublished ones to prove they do not
 * leak through a slug lookup.
 */
const uniqueSlugCollectionArb: fc.Arbitrary<HeritageSite[]> = fc
  .array(
    fc.boolean().chain((published) => siteArb(published)),
    { minLength: 1, maxLength: 8 },
  )
  .map((sites) =>
    sites.map((site, index) => ({ ...site, slug: `site-${index}` })),
  );

/**
 * In-memory SiteRepository honouring published-only semantics: a slug lookup
 * returns the matching *published* record and treats unpublished/absent slugs
 * as null; the listing exposes only published records. This is the minimal
 * contract the handler depends on, with no MongoDB/AWS involvement.
 */
class InMemorySiteRepository implements SiteRepository {
  private readonly sites: readonly HeritageSite[];

  constructor(sites: readonly HeritageSite[]) {
    this.sites = sites;
  }

  async listPublishedSites(): Promise<HeritageSite[]> {
    return this.sites.filter((site) => site.published);
  }

  async findPublishedSiteBySlug(slug: string): Promise<HeritageSite | null> {
    return (
      this.sites.find((site) => site.published && site.slug === slug) ?? null
    );
  }
}

describe("getSiteBySlugHandler (Property 9)", () => {
  it("returns 200 and the exact record body for any published slug", async () => {
    await fc.assert(
      fc.asyncProperty(uniqueSlugCollectionArb, async (sites) => {
        const repo = new InMemorySiteRepository(sites);

        for (const site of sites) {
          if (!site.published) {
            continue;
          }

          const response = await getSiteBySlugHandler(repo, site.slug);

          expect(response.statusCode).toBe(200);
          expect(response.headers["Content-Type"]).toBe("application/json");
          // The record projection: the handler returns the full record as-is.
          expect(JSON.parse(response.body)).toEqual(site);
        }
      }),
      { numRuns: 100 },
    );
  });
});
