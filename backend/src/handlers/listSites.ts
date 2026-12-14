/**
 * `GET /api/sites` — Content_API directory listing handler (task 5.4).
 *
 * Returns an HTTP 200 with the directory projections of every *published*
 * Heritage_Site (Req 6.1, 7.2, 7.3) and an HTTP 503 with a descriptive
 * `DATABASE_UNAVAILABLE` body when the Content_Database cannot be reached
 * (Req 6.4). Only published records are listed — the repository's
 * {@link SiteRepository.listPublishedSites} already excludes
 * `published === false` entries — and an empty result set is a normal 200 with
 * an empty array (Req 6.4 vs. an ordinary empty directory).
 *
 * The core logic is split into a storage-agnostic function,
 * {@link listSitesHandler}, that takes an injected {@link SiteRepository}. This
 * keeps it unit- and property-testable with an in-memory repository
 * (tasks 5.5 / 5.9) without any AWS or MongoDB dependency. A thin
 * {@link handler} adapter wires in the {@link MongoSiteRepository}.
 *
 * The response and error-body shapes plus the JSON/Content-Type conventions are
 * shared with {@link ./getSiteBySlug.ts} for a consistent Content_API surface.
 * Error details are never leaked: the 503 body carries only a stable
 * machine-readable `error` code and a generic, descriptive `message`.
 * Unexpected errors (anything other than {@link DatabaseUnavailableError}) are
 * rethrown so genuine programming faults are not masked as a 503.
 */
import type { DirectoryItem } from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { DatabaseUnavailableError } from "../repository.js";
import { MongoSiteRepository } from "../mongo.js";
import { toDirectoryItems } from "../projection.js";
import type { ApiErrorBody, ApiResponse } from "./getSiteBySlug.js";

/** Generic, non-leaking message for the 503 (database unreachable) outcome. */
const UNAVAILABLE_MESSAGE =
  "The content database is currently unavailable. Please try again later.";

/** Build a JSON API Gateway response with the standard content type. */
function jsonResponse(
  statusCode: number,
  payload: DirectoryItem[] | ApiErrorBody,
): ApiResponse {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };
}

/**
 * Core, storage-agnostic directory handler.
 *
 * @param repo the {@link SiteRepository} to read from (MongoDB in production,
 *   an in-memory implementation in tests).
 * @returns a {@link ApiResponse}: 200 with the array of {@link DirectoryItem}
 *   projections for the published sites (an empty array when none exist), or
 *   503 with a `DATABASE_UNAVAILABLE` body.
 * @throws re-throws any error that is not a {@link DatabaseUnavailableError}.
 */
export async function listSitesHandler(
  repo: SiteRepository,
): Promise<ApiResponse> {
  try {
    const sites = await repo.listPublishedSites();
    return jsonResponse(200, toDirectoryItems(sites));
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return jsonResponse(503, {
        error: "DATABASE_UNAVAILABLE",
        message: UNAVAILABLE_MESSAGE,
      });
    }
    // Not a connectivity failure: surface genuine faults rather than masking
    // them as a 503 or leaking their details through a controlled body.
    throw error;
  }
}

/**
 * Shared repository instance, created once per Lambda execution container and
 * reused across warm invocations (the underlying MongoDB client is itself
 * pooled at module scope in {@link ../mongo.ts}).
 */
let sharedRepository: SiteRepository | null = null;

function getRepository(): SiteRepository {
  if (sharedRepository === null) {
    sharedRepository = new MongoSiteRepository();
  }
  return sharedRepository;
}

/**
 * AWS Lambda / API Gateway adapter for `GET /api/sites`. Delegates to
 * {@link listSitesHandler} with the MongoDB-backed repository. The route takes
 * no path or query parameters, so the event is not inspected.
 */
export async function handler(): Promise<ApiResponse> {
  return listSitesHandler(getRepository());
}
