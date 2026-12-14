import { describe, it, expect } from "vitest";
import fc from "fast-check";
import type {
  DirectoryItem,
  HeritageSite,
  LocalizedText,
  MediaRef,
} from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { listSitesHandler } from "./listSites.js";
import { getSiteBySlugHandler } from "./getSiteBySlug.js";

/**
 * Feature: shanxi-heritage-website, Property 1: Directory shows exactly the published sites
 *
 * For any collection of Heritage_Site records with arbitrary `published` flags
 * (and unique slugs), the Site_Directory listing contains EXACTLY the published
 * records — every published slug appears and no unpublished slug appears — AND
 * every site that appears in the directory is retrievable through its
 * Site_Detail_Page (getSiteBySlugHandler returns HTTP 200). We drive both
 * handlers through an in-memory SiteRepository that honours published-only
 * semantics.
 *
 * Validates: Requirements 1.1, 7.2, 7.3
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
      lat: fc.double({ min: -90, max: 90, noNaN: true }),
      lng: fc.double({ min: -180, max: 180, noNaN: true }),
    }),
    category: fc.constantFrom(...CATEGORIES),
    media: fc.array(mediaRefArb, { maxLength: 6 }),
    published: fc.constant(published),
    createdAt: fc.constant("2024-01-01T00:00:00.000Z"),
    updatedAt: fc.constant("2024-01-01T00:00:00.000Z"),
  });
}

/**
 * A collection of Heritage_Site records with UNIQUE slugs and arbitrary
 * `published` flags. Slugs are assigned after generation (`site-0`, `site-1`,
 * ...) to guarantee uniqueness without biasing the rest of the record. An
 * empty collection is allowed so the "no published sites" case is exercised.
 */
const uniqueSlugCollectionArb: fc.Arbitrary<HeritageSite[]> = fc
  .array(
    fc.boolean().chain((published) => siteArb(published)),
    { maxLength: 8 },
  )
  .map((sites) =>
    sites.map((site, index) => ({ ...site, slug: `site-${index}` })),
  );

/**
 * In-memory SiteRepository honouring published-only semantics: the listing
 * exposes only published records, and a slug lookup returns the matching
 * *published* record (treating unpublished/absent slugs as null). This is the
 * minimal contract both handlers depend on, with no MongoDB/AWS involvement.
 * Defined locally to avoid conflicts with sibling test files.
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

describe("listSitesHandler (Property 1)", () => {
  it("lists exactly the published sites, each retrievable by its detail slug", async () => {
    await fc.assert(
      fc.asyncProperty(uniqueSlugCollectionArb, async (sites) => {
        const repo = new InMemorySiteRepository(sites);

        const response = await listSitesHandler(repo);
        expect(response.statusCode).toBe(200);
        expect(response.headers["Content-Type"]).toBe("application/json");

        const items = JSON.parse(response.body) as DirectoryItem[];
        const listedSlugs = new Set(items.map((item) => item.slug));
        const publishedSlugs = new Set(
          sites.filter((site) => site.published).map((site) => site.slug),
        );

        // The directory contains EXACTLY the published slugs: every published
        // slug appears, and no unpublished slug appears.
        expect(listedSlugs).toEqual(publishedSlugs);
        // No duplicates: the listing has one entry per published site.
        expect(items.length).toBe(publishedSlugs.size);

        // Every listed site is retrievable through its Site_Detail_Page.
        for (const item of items) {
          const detail = await getSiteBySlugHandler(repo, item.slug);
          expect(detail.statusCode).toBe(200);
        }
      }),
      { numRuns: 100 },
    );
  });
});
