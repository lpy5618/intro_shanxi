/**
 * `GET /api/sites/{slug}` — Content_API detail handler (task 5.6).
 *
 * Returns the full published Heritage_Site record for a matching Site_Slug
 * (Req 6.1, 6.2), an HTTP 404 with a descriptive `SITE_NOT_FOUND` body when no
 * published site matches (Req 6.3, 2.4), and an HTTP 503 with a descriptive
 * `DATABASE_UNAVAILABLE` body when the Content_Database cannot be reached
 * (Req 6.4).
 *
 * The core logic is split into a storage-agnostic function,
 * {@link getSiteBySlugHandler}, that takes an injected {@link SiteRepository}.
 * This keeps it unit- and property-testable with an in-memory repository
 * (tasks 5.7 / 5.8) without any AWS or MongoDB dependency. A thin
 * {@link handler} adapter wires in the {@link MongoSiteRepository} and extracts
 * the slug from the API Gateway path parameters.
 *
 * Error details are never leaked: the bodies carry a stable machine-readable
 * `error` code and a generic, descriptive `message` only. Unexpected errors
 * (i.e. anything other than {@link DatabaseUnavailableError}) are rethrown so
 * genuine programming faults are not masked as a 503.
 */
import type { HeritageSite } from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { DatabaseUnavailableError } from "../repository.js";
import { MongoSiteRepository } from "../mongo.js";

/** Machine-readable error codes returned in Content_API error bodies. */
export type ApiErrorCode = "SITE_NOT_FOUND" | "DATABASE_UNAVAILABLE";

/** Consistent error body shape shared across Content_API endpoints. */
export interface ApiErrorBody {
  /** Stable, machine-readable code the frontend can branch on. */
  error: ApiErrorCode;
  /** Descriptive but generic message; never leaks internal details. */
  message: string;
}

/**
 * API Gateway (Lambda proxy) style response. `body` is always a JSON string so
 * the shape is uniform across success (a {@link HeritageSite}) and error
 * ({@link ApiErrorBody}) outcomes.
 */
export interface ApiResponse {
  statusCode: number;
  headers: { "Content-Type": string };
  body: string;
}

/** Generic, non-leaking messages for each non-200 outcome. */
const NOT_FOUND_MESSAGE =
  "No published heritage site matches the requested identifier.";
const UNAVAILABLE_MESSAGE =
  "The content database is currently unavailable. Please try again later.";

/** Build a JSON API Gateway response with the standard content type. */
function jsonResponse(
  statusCode: number,
  payload: HeritageSite | ApiErrorBody,
): ApiResponse {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };
}

/**
 * Core, storage-agnostic detail handler.
 *
 * @param repo the {@link SiteRepository} to read from (MongoDB in production,
 *   an in-memory implementation in tests).
 * @param slug the Site_Slug extracted from the request path.
 * @returns a {@link ApiResponse}: 200 with the full record, 404 with a
 *   `SITE_NOT_FOUND` body, or 503 with a `DATABASE_UNAVAILABLE` body.
 * @throws re-throws any error that is not a {@link DatabaseUnavailableError}.
 */
export async function getSiteBySlugHandler(
  repo: SiteRepository,
  slug: string,
): Promise<ApiResponse> {
  try {
    const site = await repo.findPublishedSiteBySlug(slug);
    if (site === null) {
      return jsonResponse(404, {
        error: "SITE_NOT_FOUND",
        message: NOT_FOUND_MESSAGE,
      });
    }
    return jsonResponse(200, site);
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
 * Minimal structural view of the API Gateway proxy event this adapter needs.
 * Declared locally to avoid a build-time dependency on `@types/aws-lambda`.
 */
export interface ApiGatewayEventLike {
  pathParameters?: Record<string, string | undefined> | null;
}

/**
 * Shared repository instance, created once per Lambda execution container and
 * reused across warm invocations (the underlying MongoDB client is itself
 * pooled at module scope in {@link ./mongo.ts}).
 */
let sharedRepository: SiteRepository | null = null;

function getRepository(): SiteRepository {
  if (sharedRepository === null) {
    sharedRepository = new MongoSiteRepository();
  }
  return sharedRepository;
}

/**
 * AWS Lambda / API Gateway adapter for `GET /api/sites/{slug}`. Extracts the
 * `slug` path parameter and delegates to {@link getSiteBySlugHandler} with the
 * MongoDB-backed repository. A missing slug resolves to a 404, since no
 * published site can match an empty identifier.
 */
export async function handler(
  event: ApiGatewayEventLike,
): Promise<ApiResponse> {
  const slug = event.pathParameters?.slug ?? "";
  return getSiteBySlugHandler(getRepository(), slug);
}
