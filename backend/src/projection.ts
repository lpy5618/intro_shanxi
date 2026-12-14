/**
 * Directory projection builder for the Content_API (Req 1.2).
 *
 * The Site_Directory listing does not need the full Heritage_Site record — it
 * only renders a name, a short summary, a representative thumbnail, and a
 * category per entry. This module projects a {@link HeritageSite} down to the
 * lightweight {@link DirectoryItem} shape returned by `GET /api/sites`
 * (task 5.4).
 *
 * The projection is a pure function of its input: given the same site it always
 * yields the same item, with no I/O or shared state. This keeps it trivially
 * unit- and property-testable (design Testing Strategy → P2, task 5.3).
 */
import type { DirectoryItem, HeritageSite, MediaRef } from "@shanxi/shared";

/**
 * Resolve the directory thumbnail key for a site.
 *
 * The thumbnail is the S3 object `key` of the **first** media entry flagged
 * `isThumbnail === true`, matching the design's "one image flagged for the
 * directory thumbnail" contract (see {@link MediaRef.isThumbnail}). When no
 * media entry is flagged, the thumbnail resolves to `null` so the directory can
 * render a placeholder rather than a broken image (Req 1.2).
 *
 * Using the first match keeps the result deterministic even if a record ever
 * carries more than one flagged entry.
 *
 * @param media the site's media references.
 * @returns the flagged entry's key, or `null` when none is flagged.
 */
function resolveThumbnailKey(media: readonly MediaRef[]): string | null {
  const thumbnail = media.find((entry) => entry.isThumbnail === true);
  return thumbnail?.key ?? null;
}

/**
 * Project a single {@link HeritageSite} onto the {@link DirectoryItem} shape
 * used by the Site_Directory listing (Req 1.2).
 *
 * Carries over the site's `slug`, localized `name`, localized `summary`, and
 * `category` verbatim, and resolves `thumbnailKey` from the media flagged as
 * the thumbnail (or `null` when none exists).
 *
 * @param site the source Heritage_Site record.
 * @returns the directory projection for that site.
 */
export function toDirectoryItem(site: HeritageSite): DirectoryItem {
  return {
    slug: site.slug,
    name: site.name,
    summary: site.summary,
    thumbnailKey: resolveThumbnailKey(site.media),
    category: site.category,
  };
}

/**
 * Project a collection of {@link HeritageSite} records onto their
 * {@link DirectoryItem} projections, preserving order.
 *
 * Convenience batch helper for the listSites handler (task 5.4), equivalent to
 * mapping {@link toDirectoryItem} over the input.
 *
 * @param sites the source Heritage_Site records.
 * @returns one directory projection per input site, in the same order.
 */
export function toDirectoryItems(sites: readonly HeritageSite[]): DirectoryItem[] {
  return sites.map(toDirectoryItem);
}
