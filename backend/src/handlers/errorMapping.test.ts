/**
 * Edge-case tests for Content_API error mapping (task 5.9).
 *
 * These are example / edge-case tests (NOT property-based tests): they use
 * plain Vitest `it` cases with small, purpose-built in-memory repositories to
 * pin down the boundary behaviours of the two read handlers:
 *
 *   (a) Empty collections — {@link listSitesHandler} over a repository with no
 *       published sites returns HTTP 200 with an empty array (a normal empty
 *       directory, not an error).
 *   (b) Injected database failure — a repository whose methods reject with
 *       {@link DatabaseUnavailableError} makes BOTH {@link listSitesHandler}
 *       and {@link getSiteBySlugHandler} return HTTP 503 with
 *       `{ error: "DATABASE_UNAVAILABLE" }` (Req 6.4).
 *   (c) Not-found path — {@link getSiteBySlugHandler} over a repository that
 *       returns `null` (unknown or unpublished slug) returns HTTP 404 with
 *       `{ error: "SITE_NOT_FOUND" }` (Req 6.3).
 *
 * The fake repositories are kept LOCAL to this file so they do not collide with
 * the in-memory repositories introduced by the sibling property tests
 * (tasks 5.7 / 5.8).
 *
 * Requirements: 6.3, 6.4
 */
import { describe, it, expect } from "vitest";
import type { HeritageSite } from "@shanxi/shared";
import type { SiteRepository } from "../repository.js";
import { DatabaseUnavailableError } from "../repository.js";
import { listSitesHandler } from "./listSites.js";
import { getSiteBySlugHandler } from "./getSiteBySlug.js";

/** A repository that holds no published sites — models an empty directory. */
class EmptyRepository implements SiteRepository {
  async listPublishedSites(): Promise<HeritageSite[]> {
    return [];
  }

  async findPublishedSiteBySlug(): Promise<HeritageSite | null> {
    return null;
  }
}

/**
 * A repository whose every read rejects with {@link DatabaseUnavailableError},
 * simulating an unreachable Content_Database (connection/timeout failure).
 */
class UnavailableRepository implements SiteRepository {
  async listPublishedSites(): Promise<HeritageSite[]> {
    throw new DatabaseUnavailableError();
  }

  async findPublishedSiteBySlug(): Promise<HeritageSite | null> {
    throw new DatabaseUnavailableError();
  }
}

/**
 * A repository that always resolves the slug lookup to `null`, modelling an
 * unknown or unpublished Site_Slug.
 */
class NotFoundRepository implements SiteRepository {
  async listPublishedSites(): Promise<HeritageSite[]> {
    return [];
  }

  async findPublishedSiteBySlug(): Promise<HeritageSite | null> {
    return null;
  }
}

describe("Content_API error mapping (edge cases)", () => {
  describe("(a) empty collections", () => {
    it("listSitesHandler returns 200 with an empty array when no published sites exist", async () => {
      const response = await listSitesHandler(new EmptyRepository());

      expect(response.statusCode).toBe(200);
      expect(response.headers["Content-Type"]).toBe("application/json");
      expect(JSON.parse(response.body)).toEqual([]);
    });
  });

  describe("(b) injected database failure → 503 (Req 6.4)", () => {
    it("listSitesHandler returns 503 with { error: 'DATABASE_UNAVAILABLE' }", async () => {
      const response = await listSitesHandler(new UnavailableRepository());

      expect(response.statusCode).toBe(503);
      expect(JSON.parse(response.body).error).toBe("DATABASE_UNAVAILABLE");
    });

    it("getSiteBySlugHandler returns 503 with { error: 'DATABASE_UNAVAILABLE' }", async () => {
      const response = await getSiteBySlugHandler(
        new UnavailableRepository(),
        "any-slug",
      );

      expect(response.statusCode).toBe(503);
      expect(JSON.parse(response.body).error).toBe("DATABASE_UNAVAILABLE");
    });
  });

  describe("(c) unknown / unpublished slug → 404 (Req 6.3)", () => {
    it("getSiteBySlugHandler returns 404 with { error: 'SITE_NOT_FOUND' }", async () => {
      const response = await getSiteBySlugHandler(
        new NotFoundRepository(),
        "missing-slug",
      );

      expect(response.statusCode).toBe(404);
      expect(response.headers["Content-Type"]).toBe("application/json");
      expect(JSON.parse(response.body).error).toBe("SITE_NOT_FOUND");
    });
  });
});
