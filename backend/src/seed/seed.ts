/**
 * Idempotent loader for the launch content seed (Req 7.1, 7.4).
 *
 * Upserts every record in {@link heritageSiteSeed} into the Content_Database's
 * `sites` collection, keyed by the unique `slug`. Running the loader repeatedly
 * is safe: each site is matched by slug and its content is overwritten in place,
 * so no duplicates are created and Mongo assigns each new document its `_id`.
 *
 * The connection is read from the environment, mirroring the read API
 * (`MONGODB_URI`, `MONGODB_DB`, default database `shanxi_heritage`), and a
 * unique index on `slug` is ensured before upserting so the slug-uniqueness
 * invariant (Req 2.3) is enforced by the database itself.
 *
 * Usage (from the `backend` package):
 *
 * ```sh
 * MONGODB_URI="mongodb+srv://user:pass@cluster/..." \
 * MONGODB_DB="shanxi_heritage" \
 * npx tsx src/seed/seed.ts
 * ```
 *
 * or, after `npm run build`, `node dist/seed/seed.js`.
 *
 * The loader guards against running on import: {@link runSeed} only executes
 * when this module is the process entry point, so importing the seed data (for
 * the task 11.2 smoke check) never opens a database connection.
 */
import { MongoClient } from "mongodb";
import { pathToFileURL } from "node:url";
import { isValidSlug } from "@shanxi/shared";
import { heritageSiteSeed, type HeritageSiteSeed } from "./heritageSites.js";

/** Environment variable holding the Atlas connection string (SRV URI). */
const MONGODB_URI_ENV = "MONGODB_URI";
/** Environment variable holding the database name. */
const MONGODB_DB_ENV = "MONGODB_DB";

const DEFAULT_DB_NAME = "shanxi_heritage";
const SITES_COLLECTION = "sites";

/**
 * Validate the seed before touching the database: every slug must be valid per
 * {@link isValidSlug} and unique across the set. Throws when the invariant is
 * violated so a broken seed fails fast rather than partially loading.
 */
export function assertSeedIntegrity(seed: readonly HeritageSiteSeed[]): void {
  const seen = new Set<string>();
  for (const site of seed) {
    if (!isValidSlug(site.slug)) {
      throw new Error(`Invalid slug in seed: "${site.slug}"`);
    }
    if (seen.has(site.slug)) {
      throw new Error(`Duplicate slug in seed: "${site.slug}"`);
    }
    seen.add(site.slug);
  }
}

/** Result of a seed run: how many records were inserted vs. updated. */
export interface SeedResult {
  upserted: number;
  modified: number;
  total: number;
}

/**
 * Connect to the Content_Database, ensure the unique `slug` index, and upsert
 * every seed record by slug. Idempotent: re-running overwrites existing records
 * in place rather than duplicating them.
 */
export async function runSeed(
  seed: readonly HeritageSiteSeed[] = heritageSiteSeed,
): Promise<SeedResult> {
  assertSeedIntegrity(seed);

  const uri = process.env[MONGODB_URI_ENV];
  if (uri === undefined || uri.length === 0) {
    throw new Error(
      `Missing ${MONGODB_URI_ENV} environment variable for the content database.`,
    );
  }
  const dbName = process.env[MONGODB_DB_ENV] ?? DEFAULT_DB_NAME;

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const collection = client.db(dbName).collection(SITES_COLLECTION);
    await collection.createIndex({ slug: 1 }, { name: "slug_unique", unique: true });

    let upserted = 0;
    let modified = 0;
    for (const site of seed) {
      const result = await collection.updateOne(
        { slug: site.slug },
        { $set: site },
        { upsert: true },
      );
      upserted += result.upsertedCount;
      modified += result.modifiedCount;
    }
    return { upserted, modified, total: seed.length };
  } finally {
    await client.close();
  }
}

/** True when this module is being run directly (not imported). */
function isMainModule(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) {
    return false;
  }
  return import.meta.url === pathToFileURL(entry).href;
}

// Guard: only connect and load when run as a script, never on import.
if (isMainModule()) {
  runSeed()
    .then((result) => {
      console.log(
        `Seeded ${result.total} heritage sites ` +
          `(${result.upserted} inserted, ${result.modified} updated).`,
      );
      process.exit(0);
    })
    .catch((error: unknown) => {
      console.error("Failed to seed heritage sites:", error);
      process.exit(1);
    });
}
