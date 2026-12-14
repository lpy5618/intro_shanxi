# Deployment

## First Amplify deployment (static content)

The default build now publishes all 21 heritage-site records as JSON under
`frontend/dist/content/`. No Lambda, MongoDB, API credentials, or separate image
bucket is required for this version. Credited images are in `frontend/public/`.
Only published seed records are exported. Updating content and pushing a commit
rebuilds the site.

Both `amplify.yml` and `customHttp.yml` use the monorepo `applications` wrapper
with `appRoot: frontend`. A single-app `customHeaders` root causes Amplify to
reject deployment even after the frontend compiles successfully.

1. In AWS **Amplify Hosting**, create an app from GitHub and authorize access to
   `lpy5618/intro_shanxi`. Select branch `main`.
2. For monorepo settings, select app root `frontend`. The environment variable
   `AMPLIFY_MONOREPO_APP_ROOT` must also be `frontend`. Keep the repository's
   `amplify.yml`: it installs and builds from the repository root, and publishes
   `frontend/dist`.
3. Leave `VITE_API_BASE_URL` and `VITE_MEDIA_BASE_URL` unset for static hosting.
   Do not add database or AWS secrets to any `VITE_` variable: these values are
   public browser configuration. A future external Content_API can be enabled by
   setting `VITE_API_BASE_URL` to its HTTPS origin.
4. Configure the **200** SPA rewrite from `amplify/redirects.json` under
   **Hosting > Rewrites and redirects**. A committed JSON file alone does not
   apply the console rule. Avoid a catch-all rewrite that also captures JSON,
   images or JavaScript files.
5. After deployment, directly open `/en/sites/xiaoxitian`, refresh that page,
   open `/content/sites.json`, check photographs and video playback, and open
   `/en/qr/xiaoxitian`. The QR must encode the public HTTPS origin, not localhost.

The default Amplify domain is sufficient for sharing; a custom domain can be
connected later. Hosting/build charges depend on the account's plan and usage.

Local production check: `npm run build --workspace frontend`, then
`npm run preview --workspace frontend -- --host 127.0.0.1 --port 4173`.

The Heritage_Website (the React SPA in `frontend/`) is hosted on **AWS Amplify Hosting**
(Requirement 11.1). This document describes the hosting build, HTTPS/HSTS enforcement,
and the SPA deep-link rewrite. The committed config files are:

| File | Purpose |
|---|---|
| `amplify.yml` | Amplify build spec: installs workspaces and builds the SPA to `frontend/dist`. |
| `customHttp.yml` | Amplify custom response headers: HSTS + security headers (Req 11.3, 11.4). |
| `amplify/redirects.json` | SPA "Rewrites and redirects" rule: deep links serve `index.html` (200). |
| `frontend/src/deploy/securityHeaders.ts` | TS source of truth mirroring the header/rewrite values for tests. |

## Build (amplify.yml)

This is an npm workspaces monorepo. Amplify runs `npm ci` at the repo root, then
`npm run build --workspace @shanxi/frontend`, which runs `tsc --build && vite build`.
The `shared` workspace is compiled first as a project reference. The published artifact
directory is `frontend/dist` (`baseDirectory`), with `node_modules` cached between builds.

## HTTPS / HSTS enforcement (Req 11.3, 11.4)

- **Amplify serves all traffic over HTTPS by default** and issues/renews a managed TLS
  certificate for the app's domain. Requests arriving over HTTP receive a
  platform-level redirect to HTTPS — Amplify does not serve app content over an
  unencrypted connection.
- `customHttp.yml` adds a **Strict-Transport-Security (HSTS)** response header to every
  response:

  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  ```

  After the first HTTPS response, conforming browsers refuse to make plain-HTTP requests
  to the origin (and its subdomains) for one year, upgrading them to HTTPS instead. This
  is the "refuse to downgrade rather than serve unencrypted content" behavior
  (Req 11.4): the combination of the platform HTTP→HTTPS redirect and HSTS means a
  request that cannot be served encrypted is never fulfilled over plain HTTP.
- Additional hardening headers are also set: `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`,
  and a restrictive `Permissions-Policy`.

The exact header names/values are exported from
`frontend/src/deploy/securityHeaders.ts` (`HSTS_HEADER_VALUE`, `SECURITY_HEADERS`) so the
transport integration tests (task 12.3) can assert them.

## SPA deep-link rewrite (Req 2.5)

The SPA uses client-side routing (`AppRouter`) matching `/`, `/sites/:slug`, and
`/{locale}/sites/:slug`. Because a Visitor may open a detail URL directly (the QR-scan
path), the host must serve `index.html` for any non-file path so the router can resolve
the route on first paint.

`amplify/redirects.json` declares the Amplify **Rewrites and redirects** rule:

```json
[
  {
    "source": "</^[^.]+$|\\.(?!(?:css|gif|ico|jpg|jpeg|js|json|map|png|svg|txt|webp|woff|woff2|ttf|eot)$)([^.]+$)/>",
    "target": "/index.html",
    "status": "200"
  }
]
```

- `status` is **200** (a rewrite, not a 301/302 redirect), so the URL in the address bar
  is preserved and the SPA boots and resolves the deep link.
- The `source` regex matches any path with no extension, or whose extension is not a
  known static-asset extension. Real asset requests (JS, CSS, images, fonts, etc.) fall
  through and are served directly from the CDN.

Amplify rewrite rules are frequently configured in the console; this file is the
committed source of truth. In the Amplify console, open **Hosting → Rewrites and
redirects** and add a rule with the `source`, `target`, and `status` above (or import
this JSON).

---

# Backend deployment — Content_API (Lambda + API Gateway + Atlas)

> This section covers the **Content_API** (Requirements 11.2, 11.5) and is
> independent of the Amplify frontend hosting section above.

The Content_API is deployed with **AWS SAM** (CloudFormation). The
infrastructure lives under `infra/`:

| File | Purpose |
|---|---|
| `infra/template.yaml` | SAM template: two Lambda functions + API Gateway HTTP API + Atlas config. |
| `infra/samconfig.toml` | Non-secret SAM CLI deploy defaults (stack name, parameters). |
| `backend/scripts/bundle-lambdas.mjs` | esbuild bundling step that produces the deployable handler artifacts. |

## API routes (Req 11.2)

The HTTP API exposes exactly two read-only, public routes:

| Method & path | Lambda | Handler | Behavior |
|---|---|---|---|
| `GET /api/sites` | `ListSitesFunction` | `listSites.handler` | 200 with published directory items; 503 if Atlas is unreachable. |
| `GET /api/sites/{slug}` | `GetSiteBySlugFunction` | `getSiteBySlug.handler` | 200 with the published site; 404 if no match; 503 if Atlas is unreachable. |

The API is intentionally **read-only and unauthenticated** — it serves only
published content, so visitors need no auth. No write/curation endpoint is
defined here; curation is a separate, authenticated path (see the design's
security note).

## Build / bundling (real artifacts)

The handlers are ESM TypeScript in an npm-workspaces monorepo and import the
workspace package `@shanxi/shared` and the `mongodb` driver. `tsc --build`
alone leaves those bare imports in the emitted JS, so it is not independently
deployable. The bundling step fixes this:

```bash
npm run bundle --workspace @shanxi/backend
```

This runs esbuild (`backend/scripts/bundle-lambdas.mjs`) and produces, under
`backend/dist-lambda/`:

- `listSites.js` and `getSiteBySlug.js` — self-contained CommonJS bundles with
  `@shanxi/shared` and `mongodb` inlined (each exports `handler`).
- `package.json` (`{ "type": "commonjs" }`) — so the runtime treats the `.js`
  bundles as CommonJS even though the backend workspace is `"type": "module"`.

The SAM template's `CodeUri` points at `backend/dist-lambda`, so no
`node_modules` is packaged. The `dist-lambda/` and `.aws-sam/` directories are
git-ignored. The mongodb driver's optional native/peer add-ons (compression,
alternate auth, CSFLE) are left `external`; they are not needed for a standard
Atlas SRV connection and the driver degrades gracefully without them.

## MongoDB Atlas connectivity & secrets (Req 11.5)

Credentials are **never committed**. The Atlas SRV connection string is stored
in **AWS Secrets Manager**; the template references it by name and CloudFormation
resolves it at deploy time into the `MONGODB_URI` Lambda environment variable
(encrypted at rest by Lambda). `ssm-secure` dynamic references are not supported
in Lambda environment variables, which is why Secrets Manager is used.

1. Create a free-tier (M0) MongoDB Atlas cluster and a database user with
   read access to the `shanxi_heritage` database (`sites` collection).
2. In Atlas **Network Access**, allow the Lambda egress. The simplest option
   for a free-tier setup is to allow `0.0.0.0/0`; for tighter control, put the
   functions in a VPC with a NAT gateway and allowlist that egress IP.
3. Store the SRV connection string as a Secrets Manager secret (plaintext
   value, no JSON key):

   ```bash
   aws secretsmanager create-secret \
     --name shanxi-heritage/mongodb-uri \
     --secret-string 'mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority'
   ```

The Lambda reads `MONGODB_URI` (required) and `MONGODB_DB` (default
`shanxi_heritage`) exactly as `backend/src/mongo.ts` expects. The driver is
configured with a 5s server-selection/connect timeout and a small pool
(`maxPoolSize: 5`) to fit the free-tier connection budget, and a single client
is reused across warm invocations.

## Deploy

```bash
# 1. Build the deployable handler artifacts
npm run bundle --workspace @shanxi/backend

# 2. Ensure the Atlas secret exists (see above), then deploy
sam deploy --guided \
  --template-file infra/template.yaml \
  --config-file infra/samconfig.toml
```

`sam deploy --guided` will prompt for `MongoSecretName`, `MongoDbName`, and
`ApiStageName` (defaults in `infra/samconfig.toml`) and save your choices. On
success it prints the `ApiBaseUrl`, `ListSitesUrl`, and `GetSiteBySlugUrlTemplate`
outputs. Point the frontend's Content_API base URL at `ApiBaseUrl`.

> Redeploys: re-run `npm run bundle --workspace @shanxi/backend` before each
> `sam deploy` so the latest handler code is packaged.
