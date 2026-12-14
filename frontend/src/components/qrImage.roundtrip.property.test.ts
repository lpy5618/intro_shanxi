import { describe, it, expect } from "vitest";
import fc from "fast-check";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { buildDetailUrl } from "@shanxi/shared";
import type { Locale } from "@shanxi/shared";
import { generateQrPng } from "./qrImage.js";

/**
 * Property-based test for Property 5 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 5: QR URL round-trip and resolution
 *
 * For any base URL, Site_Slug, and optional locale, decoding the QR code
 * produced by the QR_Generator SHALL yield exactly the canonical
 * Site_Detail_Page URL built from those inputs, and routing that decoded URL
 * SHALL extract the same Site_Slug (and locale).
 *
 * Validates: Requirements 3.1, 3.3
 */

// --- Router matcher -----------------------------------------------------

/**
 * Minimal local router matcher for `/{locale?}/sites/:slug`.
 *
 * AppRouter is implemented later (task 9.2); this local matcher stands in to
 * prove the decoded URL is routable to the same slug/locale. It matches the
 * trailing detail path of a URL, optionally prefixed by a supported locale.
 */
const DETAIL_ROUTE = /(?:\/(zh|en))?\/sites\/([a-z0-9-]+)$/;

function matchDetailRoute(
  url: string,
): { slug: string; locale?: Locale } | null {
  const match = DETAIL_ROUTE.exec(url);
  if (match === null) {
    return null;
  }
  const [, locale, slug] = match;
  return locale === undefined
    ? { slug }
    : { slug, locale: locale as Locale };
}

// --- QR decoding --------------------------------------------------------

/**
 * Decode a PNG QR data URL back to the text it encodes.
 *
 * jsdom's canvas cannot rasterize a PNG, so we decode the PNG to raw RGBA
 * pixels with the pure-JS `pngjs` reader and feed `{ data, width, height }`
 * to `jsqr`. This path runs unchanged under Node/jsdom.
 */
function decodeQrDataUrl(dataUrl: string): string | null {
  const commaIndex = dataUrl.indexOf(",");
  const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
  const png = PNG.sync.read(Buffer.from(base64, "base64"));
  const pixels = new Uint8ClampedArray(
    png.data.buffer,
    png.data.byteOffset,
    png.data.length,
  );
  const result = jsQR(pixels, png.width, png.height);
  return result === null ? null : result.data;
}

// --- Generators ---------------------------------------------------------

/** A single slug segment: one or more lowercase alphanumerics. */
const segmentArb = fc
  .array(
    fc.constantFrom(..."abcdefghijklmnopqrstuvwxyz0123456789".split("")),
    { minLength: 1, maxLength: 8 },
  )
  .map((chars) => chars.join(""));

/**
 * A Site_Slug conforming to the grammar `^[a-z0-9]+(?:-[a-z0-9]+)*$`:
 * lowercase alphanumeric segments joined by single hyphens.
 */
const slugArb: fc.Arbitrary<string> = fc
  .array(segmentArb, { minLength: 1, maxLength: 4 })
  .map((segments) => segments.join("-"));

/**
 * A base URL: `https://{host}` with an optional port, no path. Keeping the
 * base free of extra path segments ensures the router matcher reads the
 * locale/slug purely from the canonical detail path.
 */
const baseUrlArb: fc.Arbitrary<string> = fc
  .tuple(
    fc.domain(),
    fc.option(fc.integer({ min: 1, max: 65535 }), { nil: undefined }),
    fc.boolean(),
  )
  .map(([host, port, trailingSlash]) => {
    const authority = port === undefined ? host : `${host}:${port}`;
    return `https://${authority}${trailingSlash ? "/" : ""}`;
  });

/** Optional Supported_Language prefix. */
const localeArb: fc.Arbitrary<Locale | undefined> = fc.option(
  fc.constantFrom<Locale>("zh", "en"),
  { nil: undefined },
);

describe("QR URL round-trip and resolution (Property 5)", () => {
  it("decodes to the canonical URL and routes to the same slug/locale", async () => {
    await fc.assert(
      fc.asyncProperty(
        baseUrlArb,
        slugArb,
        localeArb,
        async (baseUrl, slug, locale) => {
          const canonicalUrl = buildDetailUrl(baseUrl, slug, locale);

          const { dataUrl } = await generateQrPng(canonicalUrl);
          const decodedUrl = decodeQrDataUrl(dataUrl);

          // Round-trip: the decoded QR text equals the canonical URL exactly.
          expect(decodedUrl).toBe(canonicalUrl);

          // Resolution: routing the decoded URL extracts the same slug/locale.
          const routed = matchDetailRoute(decodedUrl as string);
          expect(routed).not.toBeNull();
          expect(routed?.slug).toBe(slug);
          expect(routed?.locale).toBe(locale);
        },
      ),
      { numRuns: 100 },
    );
  }, 60000);
});
