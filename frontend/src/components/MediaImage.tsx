/**
 * MediaImage — renders a single Media_Store image with graceful loading and
 * failure handling for the Heritage_Website (design "MediaImage" component).
 *
 * Responsibilities (Req 5.1, 5.2, 5.3, 10.3):
 * - Derive the image `src` from a Media_Store key (Req 5.1). Either pass a
 *   `mediaKey` + `baseUrl` (joined via {@link mediaUrl}) or a pre-resolved
 *   `src`. When both a base and key are given, the key is resolved against the
 *   base; a `data:`/absolute key passes through unchanged.
 * - While the image is loading, show a loading placeholder (Req 5.2).
 * - If the image fails to load, replace the loading placeholder with a
 *   fallback placeholder and keep rendering surrounding content, regardless of
 *   how many sibling images also fail (Req 5.3). Failure handling is entirely
 *   per-instance, so a gallery of MediaImages can each independently fail.
 * - Defer below-the-fold images until they approach the viewport via native
 *   lazy loading (`loading="lazy"`, Req 10.3); pass `eager` to opt out.
 *
 * State transitions: `loading -> loaded` (placeholder hidden, image shown) or
 * `loading -> error` (image hidden, fallback placeholder shown). The `<img>`
 * element is always mounted while not errored so its `load`/`error` events
 * fire; it is visually hidden until it has loaded.
 *
 * Test hooks (data-testid), suffixed onto {@link MediaImageProps.testId}
 * (default `"media-image"`): `-img` (the `<img>`), `-loading` (loading
 * placeholder), `-fallback` (fallback placeholder). The image also carries a
 * `data-media-key` attribute so tests can target a specific asset in a gallery.
 */

import { useState } from "react";
import { mediaUrl } from "./mediaUrl.js";

/** Internal load lifecycle for a single image. */
type LoadStatus = "loading" | "loaded" | "error";

/** Props for {@link MediaImage}. */
export interface MediaImageProps {
  /**
   * The Media_Store (S3) object key for this asset (Req 5.1). Resolved against
   * {@link MediaImageProps.baseUrl} when `src` is not supplied.
   */
  mediaKey: string;
  /**
   * The Media_Store base URL (CDN origin + optional path). Combined with
   * `mediaKey` via {@link mediaUrl} to derive the source. Ignored when `src`
   * is provided.
   */
  baseUrl?: string;
  /**
   * A pre-derived image source. When provided it overrides base+key
   * derivation (the `mediaKey` is still exposed via `data-media-key`).
   */
  src?: string;
  /** Alternative text for the image. */
  alt?: string;
  /** Optional rendered width in pixels. */
  width?: number;
  /** Optional rendered height in pixels. */
  height?: number;
  /** Optional class applied to the wrapper element. */
  className?: string;
  /**
   * When `true` (default) the image uses native lazy loading so below-the-fold
   * assets defer until they approach the viewport (Req 10.3). Set `false` for
   * above-the-fold / priority images.
   */
  lazy?: boolean;
  /**
   * Test-id prefix for this instance. Defaults to `"media-image"`. The wrapper,
   * image, and placeholders derive their `data-testid` values from it, so a
   * gallery can pass distinct prefixes or rely on `getAllByTestId`.
   */
  testId?: string;
}

/**
 * Render a Media_Store image with a loading placeholder, an error fallback,
 * and native lazy loading. See the module doc for the full contract.
 */
export function MediaImage({
  mediaKey,
  baseUrl,
  src,
  alt = "",
  width,
  height,
  className,
  lazy = true,
  testId = "media-image",
}: MediaImageProps) {
  const resolvedSrc =
    src ?? mediaUrl(baseUrl ?? "", mediaKey);

  const [load, setLoad] = useState<{ src: string; status: LoadStatus }>({ src: resolvedSrc, status: "loading" });
  // Reset synchronously: an effect can run after a cached image's onLoad.
  if (load.src !== resolvedSrc) {
    setLoad({ src: resolvedSrc, status: "loading" });
  }
  const status = load.src === resolvedSrc ? load.status : "loading";

  const imgTestId = `${testId}-img`;
  const loadingTestId = `${testId}-loading`;
  const fallbackTestId = `${testId}-fallback`;

  return (
    <span className={className} data-testid={testId}>
      {status === "loading" && (
        <span
          className="media-image__placeholder media-image__placeholder--loading"
          role="status"
          aria-live="polite"
          aria-label="Loading image"
          data-testid={loadingTestId}
        />
      )}

      {status === "error" ? (
        <span
          className="media-image__placeholder media-image__placeholder--fallback"
          role="img"
          aria-label={alt !== "" ? `${alt} (image unavailable)` : "Image unavailable"}
          data-media-key={mediaKey}
          data-testid={fallbackTestId}
        />
      ) : (
        <img
          src={resolvedSrc}
          alt={alt}
          width={width}
          height={height}
          loading={lazy ? "lazy" : "eager"}
          decoding="async"
          data-media-key={mediaKey}
          data-testid={imgTestId}
          style={status === "loaded" ? undefined : { visibility: "hidden" }}
          onLoad={() => setLoad({ src: resolvedSrc, status: "loaded" })}
          onError={() => setLoad({ src: resolvedSrc, status: "error" })}
        />
      )}
    </span>
  );
}

export { mediaUrl };
