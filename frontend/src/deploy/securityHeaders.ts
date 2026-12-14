/**
 * Deployment security header constants for the Heritage_Website on AWS Amplify Hosting.
 *
 * These values are the single source of truth that the committed infra config files
 * (`customHttp.yml`, `amplify/redirects.json`) mirror. Integration tests (task 12.3)
 * import these constants to assert HTTPS enforcement / refusal-to-downgrade behavior
 * without hard-coding header strings.
 *
 * Requirements: 11.1 (Amplify hosting), 11.3 (serve over HTTPS), 11.4 (refuse to downgrade).
 */

/**
 * Strict-Transport-Security (HSTS) header value applied to every response.
 *
 * `max-age=31536000` (1 year) with `includeSubDomains` and `preload` instructs
 * conforming browsers to only ever contact the origin over HTTPS, so an attempt to
 * load over plain HTTP is upgraded/refused by the browser rather than downgraded.
 * This backs Requirements 11.3 and 11.4 together with Amplify's platform-level
 * HTTP -> HTTPS redirect.
 */
export const HSTS_HEADER_NAME = "Strict-Transport-Security";
export const HSTS_HEADER_VALUE = "max-age=31536000; includeSubDomains; preload";

/**
 * The full set of security response headers configured in `customHttp.yml`.
 * Keyed by header name; values match the committed YAML exactly.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  [HSTS_HEADER_NAME]: HSTS_HEADER_VALUE,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
});

/**
 * The applies-to-all-paths glob pattern used by the Amplify custom-headers rule.
 */
export const SECURITY_HEADERS_PATTERN = "**";

/**
 * SPA deep-link rewrite: any request path that is not a static file asset is
 * rewritten (HTTP 200, not a redirect) to `/index.html` so the client-side router
 * (AppRouter) can resolve `/`, `/sites/:slug`, and `/{locale}/sites/:slug` on first
 * paint. Mirrors the committed `amplify/redirects.json`.
 *
 * Requirements: 2.5 (deep-link render) via 11.1 host config.
 */
export const SPA_REWRITE_TARGET = "/index.html";
export const SPA_REWRITE_STATUS = "200";

/**
 * Amplify rewrite `source` pattern. Matches any path with no file extension, or
 * whose extension is NOT one of the known static-asset extensions, and rewrites it
 * to index.html. Real asset requests (js/css/images/fonts/etc.) fall through to the
 * CDN and are served directly.
 */
export const SPA_REWRITE_SOURCE =
  "</^[^.]+$|\\.(?!(?:css|gif|ico|jpg|jpeg|js|json|map|png|svg|txt|webp|woff|woff2|ttf|eot)$)([^.]+$)/>";
