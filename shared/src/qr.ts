/**
 * Canonical Site_Detail_Page URL construction for QR encoding.
 *
 * The QR_Generator encodes the exact URL a Visitor's scan must resolve to
 * (Req 3.1, 3.3). `buildDetailUrl` is a pure string function that produces the
 * canonical detail URL so that the value encoded into a QR code round-trips
 * cleanly: a router matcher for `/{locale?}/sites/:slug` can extract the same
 * Site_Slug that was passed in.
 */

import type { Locale } from "./types.js";

/**
 * Build the canonical Site_Detail_Page URL for a Heritage_Site.
 *
 * The result is:
 * - `{baseUrl}/{locale}/sites/{slug}` when a `locale` is provided, and
 * - `{baseUrl}/sites/{slug}` when no `locale` is provided.
 *
 * Any trailing slashes on `baseUrl` are normalized away so the result never
 * contains a double slash between the base and the path. The path segments are
 * joined with single slashes, keeping the URL cleanly matchable by a router.
 *
 * This is a pure function: it performs only string manipulation and returns a
 * new string without side effects.
 *
 * @param baseUrl - The origin (and optional base path) the SPA is served from,
 *   e.g. `https://example.com` or `https://example.com/`.
 * @param slug - A stable, URL-safe Site_Slug (see the slug grammar in design).
 * @param locale - Optional Supported_Language prefix for the URL.
 * @returns The canonical detail URL, free of double slashes at the base join.
 */
export function buildDetailUrl(
  baseUrl: string,
  slug: string,
  locale?: Locale,
): string {
  // Normalize the base by removing any trailing slash(es) so joining with the
  // path below never produces a double slash.
  const normalizedBase = baseUrl.replace(/\/+$/, "");

  const path =
    locale === undefined
      ? `/sites/${slug}`
      : `/${locale}/sites/${slug}`;

  return `${normalizedBase}${path}`;
}
