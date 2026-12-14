/**
 * MongoDB Atlas data layer for the Content_API (Req 6.1, 11.5).
 *
 * A single {@link MongoClient} is created and connected **once per Lambda
 * execution container** and reused across warm invocations. The client and its
 * connection promise live at module scope (outside any handler), which keeps
 * the small free-tier Atlas connection pool from being exhausted by repeated
 * cold-style connects (design: "A single MongoDB client is initialized outside
 * the handler and reused across warm invocations").
 *
 * Connection, server-selection, and timeout failures are translated into the
 * dedicated {@link DatabaseUnavailableError} so the handlers can return HTTP 503
 * (Req 6.4).
 */
import {
  MongoClient,
  MongoServerSelectionError,
  MongoNetworkError,
  MongoNetworkTimeoutError,
  type Collection,
  type Db,
} from "mongodb";
import type { HeritageSite } from "@shanxi/shared";
import { DatabaseUnavailableError, type SiteRepository } from "./repository.js";

/** Environment variable holding the Atlas connection string (SRV URI). */
const MONGODB_URI_ENV = "MONGODB_URI";
/** Environment variable holding the database name. */
const MONGODB_DB_ENV = "MONGODB_DB";

const DEFAULT_DB_NAME = "shanxi_heritage";
const SITES_COLLECTION = "sites";

/**
 * Connection options tuned for Lambda: fail fast on an unreachable cluster so a
 * hung connect surfaces as a 503 rather than stalling the invocation until the
 * platform timeout.
 */
const CLIENT_OPTIONS = {
  serverSelectionTimeoutMS: 5_000,
  connectTimeoutMS: 5_000,
  // Keep the pool tiny — the free tier allows only a handful of connections.
  maxPoolSize: 5,
} as const;

/**
 * Module-level cache of the connection promise. Reused across warm invocations.
 * Reset to `null` on failure so a later invocation can retry from a clean slate
 * instead of reusing a permanently-rejected promise.
 */
let clientPromise: Promise<MongoClient> | null = null;
/** Tracks index creation so it is attempted at most once per connected client. */
let indexesEnsured = false;

/** Detect the mongodb driver errors that mean "cannot reach the database". */
function isUnreachableError(error: unknown): boolean {
  return (
    error instanceof MongoServerSelectionError ||
    error instanceof MongoNetworkError ||
    error instanceof MongoNetworkTimeoutError
  );
}

/**
 * Wrap an unknown failure in {@link DatabaseUnavailableError} when it represents
 * an unreachable database; otherwise rethrow it unchanged so genuine
 * programming errors are not masked as 503s.
 */
function toDatabaseError(error: unknown): never {
  if (error instanceof DatabaseUnavailableError) {
    throw error;
  }
  if (isUnreachableError(error)) {
    throw new DatabaseUnavailableError(undefined, { cause: error });
  }
  throw error;
}

/**
 * Return the shared, connected {@link MongoClient}, creating and connecting it
 * on first use. Subsequent (warm) invocations reuse the same connection.
 */
function getClient(): Promise<MongoClient> {
  if (clientPromise === null) {
    const uri = process.env[MONGODB_URI_ENV];
    if (uri === undefined || uri.length === 0) {
      throw new DatabaseUnavailableError(
        `Missing ${MONGODB_URI_ENV} configuration for the content database.`,
      );
    }

    const client = new MongoClient(uri, CLIENT_OPTIONS);
    clientPromise = client.connect().catch((error: unknown) => {
      // Allow a future invocation to retry the connection.
      clientPromise = null;
      indexesEnsured = false;
      return toDatabaseError(error);
    });
  }
  return clientPromise;
}

/** Resolve the sites collection from the connected client. */
async function getSitesCollection(): Promise<Collection<HeritageSite>> {
  const client = await getClient();
  const dbName = process.env[MONGODB_DB_ENV] ?? DEFAULT_DB_NAME;
  const db: Db = client.db(dbName);
  const collection = db.collection<HeritageSite>(SITES_COLLECTION);
  await ensureIndexes(collection);
  return collection;
}

/**
 * Create the indexes backing the read API, at most once per connected client:
 * a unique index on `slug` (enforces stable uniqueness, Req 2.3, and backs fast
 * slug lookups) and an index on `published` (supports the directory filter).
 */
async function ensureIndexes(
  collection: Collection<HeritageSite>,
): Promise<void> {
  if (indexesEnsured) {
    return;
  }
  await collection.createIndexes([
    { key: { slug: 1 }, name: "slug_unique", unique: true },
    { key: { published: 1 }, name: "published_idx" },
  ]);
  indexesEnsured = true;
}

/**
 * MongoDB Atlas-backed {@link SiteRepository}. Reads only published content and
 * maps connectivity failures to {@link DatabaseUnavailableError} (Req 6.4).
 */
export class MongoSiteRepository implements SiteRepository {
  async listPublishedSites(): Promise<HeritageSite[]> {
    try {
      const collection = await getSitesCollection();
      return await collection.find({ published: true }).toArray();
    } catch (error) {
      return toDatabaseError(error);
    }
  }

  async findPublishedSiteBySlug(slug: string): Promise<HeritageSite | null> {
    try {
      const collection = await getSitesCollection();
      return await collection.findOne({ slug, published: true });
    } catch (error) {
      return toDatabaseError(error);
    }
  }
}

/**
 * Close the shared client and clear the cached connection. Intended for tests
 * and graceful shutdown; production Lambda containers keep the client warm.
 */
export async function closeConnection(): Promise<void> {
  const pending = clientPromise;
  clientPromise = null;
  indexesEnsured = false;
  if (pending !== null) {
    const client = await pending.catch(() => null);
    if (client !== null) {
      await client.close();
    }
  }
}
