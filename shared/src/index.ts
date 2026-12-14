/**
 * Public entry point for the shared module.
 *
 * Re-exports the shared domain types and pure logic modules. Additional pure
 * modules (slug, localize, search) are added here by subsequent tasks.
 */
export type {
  Locale,
  LocalizedText,
  GeoLocation,
  MediaRef,
  HeritageSite,
  DirectoryItem,
} from "./types.js";

export { filterSites } from "./search.js";
export { heritagePhotos } from "./heritagePhotos.js";
export type { SearchableSite } from "./search.js";

export { buildDetailUrl } from "./qr.js";

export type { LocalizedTextKey } from "./localize.js";
export { resolveText, resolveField } from "./localize.js";

export { makeSlug, isValidSlug, applySiteUpdate } from "./slug.js";
export type { HeritageSiteUpdate } from "./slug.js";
