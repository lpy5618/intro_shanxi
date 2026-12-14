import { describe, it, expect } from "vitest";
import fc from "fast-check";
import type { HeritageSite } from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { getSiteBySlugHandler } from "./getSiteBySlug.js";

/**
 * Feature: shanxi-heritage-website, Property 10: Unknown slug returns not-found
 *
 * For any Site_Slug that does not match a published Heritage_Site — whether the
 * slug is absent from the store entirely, or present only on an *unpublished*
 * record — a Content_API request for it returns HTTP 404 with a descriptive
 * error body whose machine-readable `error` code is "SITE_NOT_FOUND"
 * (Req 6.3, mirrored by the frontend "site not found" state in Req 2.4).
 *
 * The handler is exercised through its storage-agnostic core with a local
 * in-memory {@link SiteRepository} defined below (kept inside this file so the
 * test stays independent of any shared helper).
 *
 * Validates: Requirements 6.3
 */

/**
 * Minimal in-memory {@link SiteRepository} for the handler property tests.
 *
 * `findPublishedSiteBySlug` mirrors the production contract: it returns a record
 * only when a site with that slug exists AND is published; unpublished or absent
 * slugs resolve to `null` (which the handler maps to a 404).
 */
class InMemorySiteRepository implements SiteRepository {
  constructor(private readonly sites: readonly HeritageSite[]) {}

  async listPublishedSites(): Promise<HeritageSite[]> {
    return this.sites.filter((site) => site.published);
  }

  async findPublishedSiteBySlug(slug: string): Promise<HeritageSite | null> {
    return (
      this.sites.find((site) => site.published && site.slug === slug) ?? null
    );
  }
}

const SLUG_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
const CATEGORIES = ["temple", "grottoes", "city", "mountain"] as const;

const localizedTextArb = fc.record({
  zh: fc.stringOf(fc.constantFrom("云", "山", "寺", "城"), {
    minLength: 1,
    maxLength: 8,
  }),
  en: fc.option(fc.string({ maxLength: 8 }), { nil: undefined }),
});

/** A valid Site_Slug: lowercase-alphanumeric segments joined by single hyphens. */
const slugArb: fc.Arbitrary<string> = fc
  .array(
    fc.stringOf(fc.constantFrom(...SLUG_CHARS), { minLength: 1, maxLength: 6 }),
    { minLength: 1, maxLength: 3 },
  )
  .map((segments) => segments.join("-"));

/** Build a Heritage_Site around a given slug and published flag. */
function siteArb(slug: string, published: boolean): fc.Arbitrary<HeritageSite> {
  return fc.record({
    _id: fc.string({ maxLength: 8 }),
    slug: fc.constant(slug),
    name: localizedTextArb,
    summary: localizedTextArb,
    description: localizedTextArb,
    history: localizedTextArb,
    location: fc.record({
      lat: fc.double({ min: -90, max: 90, noNaN: true }),
      lng: fc.double({ min: -180, max: 180, noNaN: true }),
    }),
    category: fc.constantFrom(...CATEGORIES),
    media: fc.constant([]),
    published: fc.constant(published),
    createdAt: fc.constant("2024-01-01T00:00:00.000Z"),
    updatedAt: fc.constant("2024-01-01T00:00:00.000Z"),
  });
}

/**
 * A scenario: a repository populated with a mix of published and unpublished
 * sites (all slugs unique), plus a query slug that is guaranteed NOT to match
 * any published site — it is either present-but-unpublished or wholly absent.
 */
const scenarioArb = fc
  // Assign each unique slug a published flag.
  .uniqueArray(fc.record({ slug: slugArb, published: fc.boolean() }), {
    selector: (entry) => entry.slug,
    minLength: 1,
    maxLength: 10,
  })
  .chain((entries) =>
    fc
      .tuple(...entries.map((e) => siteArb(e.slug, e.published)))
      .chain((sites) => {
        const publishedSlugs = new Set(
          sites.filter((s) => s.published).map((s) => s.slug),
        );
        const unpublishedSlugs = sites
          .filter((s) => !s.published)
          .map((s) => s.slug);

        // Case (a): a slug guaranteed absent from the published set.
        const absentSlugArb = slugArb.filter((s) => !publishedSlugs.has(s));
        // Case (b): a slug present but only on an unpublished record.
        const querySlugArb =
          unpublishedSlugs.length > 0
            ? fc.oneof(absentSlugArb, fc.constantFrom(...unpublishedSlugs))
            : absentSlugArb;

        return fc.record({
          sites: fc.constant(sites),
          querySlug: querySlugArb,
        });
      }),
  );

describe("getSiteBySlugHandler unknown slug (Property 10)", () => {
  it("returns HTTP 404 with a SITE_NOT_FOUND body for absent or unpublished slugs", async () => {
    await fc.assert(
      fc.asyncProperty(scenarioArb, async ({ sites, querySlug }) => {
        const repo = new InMemorySiteRepository(sites);

        const response = await getSiteBySlugHandler(repo, querySlug);

        expect(response.statusCode).toBe(404);

        const body = JSON.parse(response.body);
        expect(body.error).toBe("SITE_NOT_FOUND");
        // Descriptive, non-empty message accompanies the code.
        expect(typeof body.message).toBe("string");
        expect(body.message.length).toBeGreaterThan(0);
      }),
      { numRuns: 200 },
    );
  });
});
