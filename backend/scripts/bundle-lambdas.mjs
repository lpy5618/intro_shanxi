/**
 * Lambda bundling step for the Content_API (task 12.2).
 *
 * The backend is authored as ESM TypeScript across an npm-workspaces monorepo:
 * the handlers import the workspace package `@shanxi/shared` and the `mongodb`
 * driver, neither of which exists in the AWS Lambda Node.js runtime. A bare
 * `tsc --build` (see `npm run build`) emits JavaScript that still carries those
 * bare import specifiers, so it is not independently deployable.
 *
 * This script uses esbuild to produce one self-contained CommonJS file per
 * handler under `backend/dist-lambda/`, with `@shanxi/shared`, `mongodb`, and
 * the rest of the dependency graph inlined. The AWS SAM template
 * (`infra/template.yaml`) points each function's `CodeUri` at that directory
 * and its `Handler` at `<file>.handler`, so no `node_modules` needs to be
 * packaged and the free-tier footprint stays small.
 *
 * The mongodb driver `require()`s a set of *optional* native/peer add-ons
 * (compression, alternate auth, client-side field-level encryption) inside
 * try/catch guards. They are intentionally marked `external` here: they are not
 * needed for a standard Atlas SRV connection, and leaving them external lets
 * the driver degrade gracefully instead of failing the bundle.
 *
 * Run with: `npm run bundle --workspace @shanxi/backend`.
 */
import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const backendRoot = resolve(scriptDir, "..");
const outDir = resolve(backendRoot, "dist-lambda");

/** Optional mongodb add-ons that are require()'d lazily and are not required
 * for a standard Atlas SRV connection. Left external so the bundle stays lean
 * and the driver's graceful-degradation paths keep working. */
const OPTIONAL_MONGODB_DEPS = [
  "@aws-sdk/credential-providers",
  "@mongodb-js/zstd",
  "gcp-metadata",
  "snappy",
  "kerberos",
  "mongodb-client-encryption",
  "aws4",
  "socks",
];

await build({
  entryPoints: {
    // Object form => output files `listSites.js` and `getSiteBySlug.js`, so the
    // SAM handler strings are `listSites.handler` / `getSiteBySlug.handler`.
    listSites: resolve(backendRoot, "src/handlers/listSites.ts"),
    getSiteBySlug: resolve(backendRoot, "src/handlers/getSiteBySlug.ts"),
  },
  outdir: outDir,
  bundle: true,
  platform: "node",
  target: "node22",
  // CommonJS output keeps the `<file>.handler` Lambda handler contract simple
  // and avoids ESM interop edge cases in the runtime.
  format: "cjs",
  sourcemap: true,
  minify: false,
  external: OPTIONAL_MONGODB_DEPS,
  logLevel: "info",
});

// The backend package is `"type": "module"`, which would otherwise make Node
// (and the Lambda runtime) interpret the emitted `.js` files as ESM. Drop a
// CommonJS marker into the output directory so the CJS bundles — and the
// `<file>.handler` Lambda handler contract — resolve correctly. This file is
// packaged alongside the handlers because SAM zips the whole `CodeUri`.
await mkdir(outDir, { recursive: true });
await writeFile(
  resolve(outDir, "package.json"),
  `${JSON.stringify({ type: "commonjs" }, null, 2)}\n`,
);

console.log("Bundled Lambda handlers to backend/dist-lambda/");
