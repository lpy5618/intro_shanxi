import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import fc from "fast-check";
import type {
  HeritageSite,
  LocalizedText,
  MediaRef,
  Locale,
} from "@shanxi/shared";
import { resolveField } from "@shanxi/shared";
import { SiteDetailPage } from "./SiteDetailPage.js";

/**
 * Property-based test for Property 3 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 3: Detail page rendering completeness
 *
 * For any published Heritage_Site, the rendered Site_Detail_Page SHALL contain
 * its name, description, historical background (history), location, and image
 * gallery. Localized text fields are resolved for the selected locale with
 * fallback to Chinese (`zh`), so the rendered text must equal
 * `resolveField(site, field, locale)`; the location block must reflect the
 * site's coordinates; and the gallery must contain exactly one image element
 * per image media reference.
 *
 * Validates: Requirements 2.2
 */

// --- Generators ---------------------------------------------------------

/** A non-empty S3-style object key for a media asset. */
const keyArb: fc.Arbitrary<string> = fc
  .string({ minLength: 1, maxLength: 24 })
  .map((s) => `media/${s.replace(/\s+/g, "-")}.bin`)
  .filter((k) => k.length > "media/.bin".length);

/**
 * Localized text whose `zh` value is always non-empty (required for the
 * name/description/history fields) and whose `en` value is sometimes present,
 * sometimes absent, and sometimes empty so both selection and fallback paths
 * are exercised.
 */
const requiredLocalizedTextArb: fc.Arbitrary<LocalizedText> = fc.record(
  {
    zh: fc.string({ minLength: 1, maxLength: 30 }),
    en: fc.option(fc.string({ minLength: 0, maxLength: 30 }), { nil: undefined }),
  },
  { requiredKeys: ["zh"] },
);

/** An image media reference (the gallery only renders `type === "image"`). */
const imageRefArb: fc.Arbitrary<MediaRef> = fc.record(
  {
    key: keyArb,
    type: fc.constant<MediaRef["type"]>("image"),
    alt: fc.option(requiredLocalizedTextArb, { nil: undefined }),
    isThumbnail: fc.option(fc.boolean(), { nil: undefined }),
  },
  { requiredKeys: ["key", "type"] },
);

/** A non-image (audio/video) media reference used to add noise to the media array. */
const playableRefArb: fc.Arbitrary<MediaRef> = fc.record(
  {
    key: keyArb,
    type: fc.constantFrom<MediaRef["type"]>("audio", "video"),
    alt: fc.option(requiredLocalizedTextArb, { nil: undefined }),
  },
  { requiredKeys: ["key", "type"] },
);

/**
 * A media array guaranteed to contain at least one image (so the gallery has
 * content) mixed with an arbitrary number of additional image/audio/video
 * references.
 */
const mediaArrayArb: fc.Arbitrary<MediaRef[]> = fc
  .tuple(
    imageRefArb,
    fc.array(fc.oneof(imageRefArb, playableRefArb), { minLength: 0, maxLength: 6 }),
  )
  .map(([first, rest]) => [first, ...rest]);

const localeArb: fc.Arbitrary<Locale> = fc.constantFrom<Locale>("zh", "en");

const baseUrlArb: fc.Arbitrary<string> = fc.constantFrom(
  "https://cdn.example.com",
  "https://cdn.example.com/",
  "https://media.shanxi-heritage.org/assets",
);

/** A published Heritage_Site with non-empty `zh` name/description/history. */
const publishedSiteArb: fc.Arbitrary<HeritageSite> = fc.record({
  _id: fc.string({ minLength: 1, maxLength: 12 }),
  slug: fc.constant("site-slug"),
  name: requiredLocalizedTextArb,
  summary: requiredLocalizedTextArb,
  description: requiredLocalizedTextArb,
  history: requiredLocalizedTextArb,
  location: fc.record(
    {
      lat: fc.double({ min: -90, max: 90, noNaN: true }),
      lng: fc.double({ min: -180, max: 180, noNaN: true }),
      placeName: fc.option(requiredLocalizedTextArb, { nil: undefined }),
    },
    { requiredKeys: ["lat", "lng"] },
  ),
  category: fc.string({ minLength: 1, maxLength: 16 }),
  media: mediaArrayArb,
  published: fc.constant(true),
  createdAt: fc.constant("2024-01-01T00:00:00.000Z"),
  updatedAt: fc.constant("2024-01-01T00:00:00.000Z"),
});

// --- Property -----------------------------------------------------------

describe("Property 3: Detail page rendering completeness", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders name, description, history, location, and image gallery for any published site", () => {
    fc.assert(
      fc.property(publishedSiteArb, localeArb, baseUrlArb, (site, locale, baseUrl) => {
        const { getByTestId, queryAllByTestId, unmount } = render(
          <SiteDetailPage site={site} locale={locale} mediaBaseUrl={baseUrl} />,
        );

        try {
          // Name: present and equal to the locale-resolved name.
          const nameEl = getByTestId("site-detail-name");
          expect(nameEl).toBeInTheDocument();
          expect(nameEl.textContent).toBe(resolveField(site, "name", locale));

          // Description: present and equal to the locale-resolved description.
          const descriptionEl = getByTestId("site-detail-description");
          expect(descriptionEl).toBeInTheDocument();
          expect(descriptionEl.textContent).toBe(
            resolveField(site, "description", locale),
          );

          // Historical background: present and equal to the resolved history.
          const historyEl = getByTestId("site-detail-history");
          expect(historyEl).toBeInTheDocument();
          expect(historyEl.textContent).toBe(resolveField(site, "history", locale));

          // Location: present and reflecting the site's coordinates.
          const locationEl = getByTestId("site-detail-location");
          expect(locationEl).toBeInTheDocument();
          const coordsEl = getByTestId("site-detail-coordinates");
          expect(coordsEl).toBeInTheDocument();
          expect(coordsEl.getAttribute("data-lat")).toBe(String(site.location.lat));
          expect(coordsEl.getAttribute("data-lng")).toBe(String(site.location.lng));

          // Image gallery: present and containing one image element per image ref.
          const galleryEl = getByTestId("site-detail-gallery");
          expect(galleryEl).toBeInTheDocument();
          const imageRefCount = site.media.filter((m) => m.type === "image").length;
          for (let i = 0; i < imageRefCount; i += 1) {
            expect(queryAllByTestId(`site-detail-gallery-image-${i}-img`)).toHaveLength(
              1,
            );
          }
          // The gallery contains exactly one <img> per image reference.
          expect(galleryEl.querySelectorAll("img")).toHaveLength(imageRefCount);
        } finally {
          unmount();
        }
      }),
      { numRuns: 100 },
    );
  });
});
