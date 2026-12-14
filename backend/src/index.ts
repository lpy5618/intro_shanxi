/**
 * Backend (Content_API) entry point.
 *
 * Re-exports the shared domain types plus the data-access layer implemented in
 * task 5.1: the storage-agnostic {@link SiteRepository} contract, the distinct
 * {@link DatabaseUnavailableError} (mapped to HTTP 503), and the MongoDB
 * Atlas-backed repository with connection reuse. The Lambda handlers
 * (listSites / getSiteBySlug) and the directory projection builder are added by
 * subsequent tasks and build on these exports.
 */
export type { HeritageSite, DirectoryItem } from "@shanxi/shared";

export type { SiteRepository } from "./repository.js";
export { DatabaseUnavailableError } from "./repository.js";

export { MongoSiteRepository, closeConnection } from "./mongo.js";

export {
  getSiteBySlugHandler,
  handler as getSiteBySlugLambda,
} from "./handlers/getSiteBySlug.js";
export {
  listSitesHandler,
  handler as listSitesLambda,
} from "./handlers/listSites.js";
export type {
  ApiResponse,
  ApiErrorBody,
  ApiErrorCode,
  ApiGatewayEventLike,
} from "./handlers/getSiteBySlug.js";

export { toDirectoryItem, toDirectoryItems } from "./projection.js";

export { heritageSiteSeed, heritageSiteSeedCount } from "./seed/heritageSites.js";
export type { HeritageSiteSeed } from "./seed/heritageSites.js";
export { runSeed, assertSeedIntegrity } from "./seed/seed.js";
export type { SeedResult } from "./seed/seed.js";
