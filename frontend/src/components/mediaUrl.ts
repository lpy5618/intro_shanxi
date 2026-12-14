/**
 * Media source derivation for the Media_Store (Amazon S3, fronted by a CDN).
 *
 * Each Heritage_Site references media by S3 object key (see `MediaRef.key` in
 * @shanxi/shared). The Heritage_Website must load those assets from the
 * Media_Store (Req 5.1); this pure helper turns a `(baseUrl, key)` pair into
 * the concrete URL the browser fetches. Keeping it separate from the React
 * component makes source derivation directly unit-testable (task 7.5).
 */

/**
 * Derive the fetchable URL for a Media_Store object.
 *
 * Joins `baseUrl` (the media CDN / bucket base, e.g.
 * `https://cdn.example.com/media`) and a Media_Store `key` with exactly one
 * slash, tolerating a trailing slash on the base and/or a leading slash on the
 * key. If `key` is already an absolute URL (`http(s)://`) or a `data:` URL it
 * is returned unchanged, so callers may pass through pre-resolved sources.
 *
 * @param baseUrl - The Media_Store base URL (CDN origin + optional path).
 * @param key - The S3 object key from a `MediaRef`.
 * @returns The concrete URL to load the asset from (Req 5.1).
 */
export function mediaUrl(baseUrl: string, key: string): string {
  if (/^https?:\/\//i.test(key) || key.startsWith("data:")) {
    return key;
  }
  const trimmedBase = baseUrl.replace(/\/+$/, "");
  if (trimmedBase === "" && key.startsWith("/")) {
    return key;
  }
  const trimmedKey = key.replace(/^\/+/, "");
  if (trimmedBase === "") {
    return baseUrl.startsWith("/") ? `/${trimmedKey}` : trimmedKey;
  }
  return `${trimmedBase}/${trimmedKey}`;
}
