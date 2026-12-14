/**
 * Content_API data-access contracts.
 *
 * This module defines the {@link SiteRepository} interface used by the read
 * API (listSites / getSiteBySlug) and the distinct {@link DatabaseUnavailableError}
 * that callers map to an HTTP 503 response when the Content_Database cannot be
 * reached (Req 6.4).
 *
 * The interface is intentionally storage-agnostic so it can be implemented by
 * both the MongoDB Atlas-backed repository (see {@link ./mongo.ts}) and an
 * in-memory repository used by the property tests for the Lambda handlers
 * (tasks 5.7 / 5.8).
 */
import type { HeritageSite } from "@shanxi/shared";

/**
 * Read-only access to published Heritage_Site content.
 *
 * Only *published* sites are exposed: unpublished records are excluded from the
 * directory listing (Req 7.3) and are treated as absent when looked up by slug
 * (Req 6.3). Both methods reject with {@link DatabaseUnavailableError} when the
 * underlying store cannot be reached (Req 6.4).
 */
export interface SiteRepository {
  /**
   * Retrieve every published Heritage_Site, for the Site_Directory listing
   * (Req 6.1, 7.2, 7.3).
   *
   * @returns the published records (empty array when none exist).
   * @throws {DatabaseUnavailableError} when the Content_Database is unreachable.
   */
  listPublishedSites(): Promise<HeritageSite[]>;

  /**
   * Find a single published Heritage_Site by its Site_Slug (Req 6.1, 6.2).
   *
   * @param slug the Site_Slug from the request path.
   * @returns the matching published record, or `null` when no published site
   *   matches the slug (absent or unpublished).
   * @throws {DatabaseUnavailableError} when the Content_Database is unreachable.
   */
  findPublishedSiteBySlug(slug: string): Promise<HeritageSite | null>;
}

/**
 * Distinct error signalling that the Content_Database could not be reached
 * (connection refused, DNS/selection failure, or timeout).
 *
 * The Content_API maps this — and only this — failure to an HTTP 503 response
 * with `{ error: "DATABASE_UNAVAILABLE", message }` (Req 6.4). Keeping it a
 * dedicated type lets handlers distinguish "cannot reach database" (503) from
 * "not found" (404) and from unexpected programming errors.
 */
export class DatabaseUnavailableError extends Error {
  /** Stable machine-readable code echoed in the 503 error body. */
  readonly code = "DATABASE_UNAVAILABLE";

  constructor(
    message = "The content database is currently unavailable.",
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "DatabaseUnavailableError";
    // Preserve the prototype chain when compiled down to older targets.
    Object.setPrototypeOf(this, DatabaseUnavailableError.prototype);
  }
}
