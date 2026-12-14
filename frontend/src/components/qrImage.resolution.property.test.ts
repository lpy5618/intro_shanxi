import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { buildDetailUrl } from "@shanxi/shared";
import type { Locale } from "@shanxi/shared";
import { generateQrPng, MIN_QR_SIZE } from "./qrImage.js";

/**
 * Property-based test for Property 6 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 6: QR minimum resolution
 *
 * For any Site_Detail_Page URL, the QR code image produced by the
 * QR_Generator SHALL have a width of at least 512 pixels and a height of at
 * least 512 pixels (to support print reproduction). When a larger `size` is
 * requested, the produced image still meets or exceeds that requested size.
 *
 * Validates: Requirements 3.4
 */

// --- Generators ---------------------------------------------------------

/**
 * A valid Site_Slug per the design grammar
 * `^[a-z0-9]+(?:-[a-z0-9]+)*$`: lowercase alphanumeric tokens joined by
 * single hyphens, with no leading/trailing/double hyphens.
 */
const slugArb: fc.Arbitrary<string> = fc
  .array(
    fc.stringMatching(/^[a-z0-9]+$/).filter((s) => s.length >= 1 && s.length <= 12),
    { minLength: 1, maxLength: 4 },
  )
  .map((tokens) => tokens.join("-"));

/** Base origins the SPA might be served from (with/without trailing slash). */
const baseUrlArb: fc.Arbitrary<string> = fc.constantFrom(
  "https://example.com",
  "https://example.com/",
  "https://shanxi-heritage.org",
  "https://sub.domain.example.co/base",
  "http://localhost:5173",
);

/** Optional Supported_Language prefix for the detail URL. */
const localeArb: fc.Arbitrary<Locale | undefined> = fc.option(
  fc.constantFrom<Locale>("zh", "en"),
  { nil: undefined },
);

/**
 * An optional requested edge length. When present it is at least
 * {@link MIN_QR_SIZE}; kept modestly bounded so 100+ iterations stay fast.
 */
const sizeArb: fc.Arbitrary<number | undefined> = fc.option(
  fc.integer({ min: MIN_QR_SIZE, max: 1024 }),
  { nil: undefined },
);

// --- Property -----------------------------------------------------------

describe("Property 6: QR minimum resolution", () => {
  it("produces QR images at least 512x512 pixels for any detail URL", async () => {
    await fc.assert(
      fc.asyncProperty(
        baseUrlArb,
        slugArb,
        localeArb,
        sizeArb,
        async (baseUrl, slug, locale, size) => {
          const url = buildDetailUrl(baseUrl, slug, locale);

          const result =
            size === undefined
              ? await generateQrPng(url)
              : await generateQrPng(url, { size });

          // Primary assertion (Req 3.4): both dimensions are >= 512.
          expect(result.width).toBeGreaterThanOrEqual(MIN_QR_SIZE);
          expect(result.height).toBeGreaterThanOrEqual(MIN_QR_SIZE);

          // Secondary assertion: a larger requested size is honored (never
          // falls short) — the effective minimum is max(MIN_QR_SIZE, size).
          const expectedMin =
            size === undefined ? MIN_QR_SIZE : Math.max(MIN_QR_SIZE, size);
          expect(result.width).toBeGreaterThanOrEqual(expectedMin);
          expect(result.height).toBeGreaterThanOrEqual(expectedMin);
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
