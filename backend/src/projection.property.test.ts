import { describe, it, expect } from "vitest";
import fc from "fast-check";
import type { HeritageSite, MediaRef, LocalizedText } from "@shanxi/shared";
import { toDirectoryItem } from "./projection.js";

/**
 * Feature: shanxi-heritage-website, Property 2: Directory projection completeness
 *
 * For any published Heritage_Site, its Site_Directory projection includes a
 * non-empty name (name.zh non-empty), a summary, and a resolved thumbnail
 * reference: the key of the FIRST media entry flagged isThumbnail === true, or
 * null when no entry is flagged. The expected thumbnailKey is recomputed
 * independently in the test and asserted to match.
 *
 * Validates: Requirements 1.2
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

/**
 * A single media reference. `isThumbnail` is intentionally omitted here so the
 * thumbnail flag can be assigned deliberately below (at most one), covering
 * both the "some flagged" and "none flagged" cases.
 */
const mediaRefArb: fc.Arbitrary<MediaRef> = fc.record(
  {
    key: fc.stringOf(fc.constantFrom(...CHARS, "0", "1", "/", "-"), {
      minLength: 1,
      maxLength: 16,
    }),
    type: fc.constantFrom(...MEDIA_TYPES),
    alt: fc.option(localizedTextArb, { nil: undefined }),
  },
  { requiredKeys: ["key", "type"] },
);

/**
 * A media array mixing image/audio/video with AT MOST ONE entry flagged as the
 * thumbnail. `thumbnailAt` selects which index gets the flag, or -1 for none,
 * so generated cases include zero-thumbnail media as well.
 */
const mediaArrayArb: fc.Arbitrary<MediaRef[]> = fc
  .array(mediaRefArb, { maxLength: 6 })
  .chain((media) =>
    fc
      .integer({ min: -1, max: media.length - 1 })
      .map((thumbnailAt) =>
        media.map((entry, index) =>
          index === thumbnailAt
            ? { ...entry, isThumbnail: true }
            : { ...entry, isThumbnail: false },
        ),
      ),
  );

/** A published Heritage_Site with a non-empty name. */
const publishedSiteArb: fc.Arbitrary<HeritageSite> = fc.record({
  _id: fc.string({ maxLength: 8 }),
  slug: fc.stringOf(fc.constantFrom("a", "b", "c", "0", "1", "-"), {
    minLength: 1,
    maxLength: 12,
  }),
  name: localizedTextArb,
  summary: localizedTextArb,
  description: localizedTextArb,
  history: localizedTextArb,
  location: fc.record({
    lat: fc.double({ min: -90, max: 90, noNaN: true }),
    lng: fc.double({ min: -180, max: 180, noNaN: true }),
  }),
  category: fc.constantFrom(...CATEGORIES),
  media: mediaArrayArb,
  published: fc.constant(true),
  createdAt: fc.constant("2024-01-01T00:00:00.000Z"),
  updatedAt: fc.constant("2024-01-01T00:00:00.000Z"),
});

/**
 * Independent recomputation of the expected thumbnail key: the key of the first
 * media entry flagged isThumbnail, or null when none is flagged. Written from
 * scratch so it acts as an oracle rather than re-invoking the module logic.
 */
function expectedThumbnailKey(media: readonly MediaRef[]): string | null {
  for (const entry of media) {
    if (entry.isThumbnail === true) {
      return entry.key;
    }
  }
  return null;
}

describe("toDirectoryItem (Property 2)", () => {
  it("projects a non-empty name, the summary, and the first-flagged thumbnail key (or null)", () => {
    fc.assert(
      fc.property(publishedSiteArb, (site) => {
        const item = toDirectoryItem(site);

        // Name carried over and non-empty in the default language (Req 1.2).
        expect(item.name).toEqual(site.name);
        expect(item.name.zh.length).toBeGreaterThan(0);

        // Summary carried over.
        expect(item.summary).toEqual(site.summary);

        // Category carried over.
        expect(item.category).toBe(site.category);

        // Thumbnail reference matches the independently-computed expectation:
        // the first isThumbnail key, or null when none is flagged.
        expect(item.thumbnailKey).toBe(expectedThumbnailKey(site.media));
      }),
      { numRuns: 200 },
    );
  });
});
