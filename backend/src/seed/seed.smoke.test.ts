import { describe, it, expect } from "vitest";
import { isValidSlug } from "@shanxi/shared";
import type { MediaRef } from "@shanxi/shared";
import { heritageSiteSeed, heritageSiteSeedCount } from "./heritageSites.js";
import { assertSeedIntegrity } from "./seed.js";

/**
 * Smoke / config check for the launch content seed (Requirement 7.4).
 *
 * The Content_Database is populated at launch from {@link heritageSiteSeed} (the
 * source of truth loaded into the DB by the idempotent loader), so verifying the
 * seed verifies the launch database content. This is a one-time-setup smoke
 * check (NOT a property test): it asserts the seed carries at least 10 published
 * Heritage_Site entries with every required field populated and all slugs unique.
 *
 * Validates: Requirements 7.4
 */

const MINIMUM_LAUNCH_ENTRIES = 10;

/** True when a localized field has a non-empty default-language (zh) value. */
function hasNonEmptyZh(field: { zh: string } | undefined): boolean {
  return field !== undefined && typeof field.zh === "string" && field.zh.trim().length > 0;
}

describe("content seed smoke check (Req 7.4)", () => {
  it("contains at least 10 heritage site entries", () => {
    expect(heritageSiteSeed.length).toBeGreaterThanOrEqual(MINIMUM_LAUNCH_ENTRIES);
  });

  it("reports a seed count matching the seed length", () => {
    expect(heritageSiteSeedCount).toBe(heritageSiteSeed.length);
    expect(heritageSiteSeedCount).toBe(21);
  });

  it("passes the loader's seed-integrity assertion (valid, unique slugs)", () => {
    expect(() => assertSeedIntegrity(heritageSiteSeed)).not.toThrow();
  });

  it("has unique slugs across all entries", () => {
    const slugs = heritageSiteSeed.map((site) => site.slug);
    const uniqueSlugs = new Set(slugs);
    expect(uniqueSlugs.size).toBe(slugs.length);
  });

  it("has every entry published", () => {
    for (const site of heritageSiteSeed) {
      expect(site.published, `entry "${site.slug}" must be published`).toBe(true);
    }
  });

  it("has all required fields populated for every entry", () => {
    for (const site of heritageSiteSeed) {
      const label = site.slug || "<missing slug>";

      // Valid, non-empty slug.
      expect(isValidSlug(site.slug), `entry "${label}" must have a valid slug`).toBe(true);

      // Non-empty default-language localized text fields.
      expect(hasNonEmptyZh(site.name), `entry "${label}" must have name.zh`).toBe(true);
      expect(hasNonEmptyZh(site.summary), `entry "${label}" must have summary.zh`).toBe(true);
      expect(
        hasNonEmptyZh(site.description),
        `entry "${label}" must have description.zh`,
      ).toBe(true);
      expect(hasNonEmptyZh(site.history), `entry "${label}" must have history.zh`).toBe(true);

      // Location with numeric lat/lng in valid ranges.
      expect(site.location, `entry "${label}" must have a location`).toBeDefined();
      expect(typeof site.location.lat, `entry "${label}" lat must be numeric`).toBe("number");
      expect(typeof site.location.lng, `entry "${label}" lng must be numeric`).toBe("number");
      expect(Number.isFinite(site.location.lat)).toBe(true);
      expect(Number.isFinite(site.location.lng)).toBe(true);
      expect(site.location.lat).toBeGreaterThanOrEqual(-90);
      expect(site.location.lat).toBeLessThanOrEqual(90);
      expect(site.location.lng).toBeGreaterThanOrEqual(-180);
      expect(site.location.lng).toBeLessThanOrEqual(180);

      // Non-empty category.
      expect(
        typeof site.category === "string" && site.category.trim().length > 0,
        `entry "${label}" must have a non-empty category`,
      ).toBe(true);

      // Non-empty media array with at least one image and exactly one thumbnail.
      expect(Array.isArray(site.media), `entry "${label}" must have a media array`).toBe(true);
      expect(site.media.length, `entry "${label}" must have at least one media entry`)
        .toBeGreaterThan(0);

      const images = site.media.filter((m: MediaRef) => m.type === "image");
      expect(images.length, `entry "${label}" must have at least one image`).toBeGreaterThan(0);

      const thumbnails = site.media.filter(
        (m: MediaRef) => m.type === "image" && m.isThumbnail === true,
      );
      expect(
        thumbnails.length,
        `entry "${label}" must have exactly one thumbnail image`,
      ).toBe(1);

      // Every media entry must reference a non-empty Media_Store key.
      for (const media of site.media) {
        expect(
          typeof media.key === "string" && media.key.trim().length > 0,
          `entry "${label}" media must have a non-empty key`,
        ).toBe(true);
      }

      // ISO 8601 timestamps present and parseable.
      expect(Number.isNaN(Date.parse(site.createdAt))).toBe(false);
      expect(Number.isNaN(Date.parse(site.updatedAt))).toBe(false);
    }
  });
});
