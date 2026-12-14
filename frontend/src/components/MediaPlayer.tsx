/**
 * MediaPlayer — renders playback controls for the audio and video assets of a
 * Heritage_Site (design "Frontend Components" → `MediaPlayer`, Req 5.4).
 *
 * Given one or more {@link MediaRef}s, the component filters down to the audio
 * and video references and renders a native `controls` element per asset: an
 * `<audio controls>` for audio and a `<video controls>` for video. Image
 * references are ignored here — they are handled by the sibling `MediaImage`
 * component. Non-media page content is unaffected: when a site has no audio or
 * video assets this component renders nothing.
 *
 * ## Source derivation
 * A `MediaRef` only carries an S3 object key (into the Media_Store), so a
 * playable source URL must be derived from it. To stay independent of the
 * shared media-URL helper being built alongside this component, `MediaPlayer`
 * derives sources locally: pass a `baseUrl` (a CDN/S3 origin) and it joins it
 * with each key, or pass a `resolveSrc` callback to fully control the mapping.
 * A pre-derived `src` can also be supplied directly on a ref via
 * {@link PlayableMediaRef}.
 *
 * ## Test hooks (for Property 8, task 7.4)
 * Every rendered control carries `data-testid="media-player-control"` so a
 * test can assert that the number of controls equals the number of audio/video
 * references on the site. Each control additionally exposes its kind via
 * `data-media-type` ("audio" | "video") and its originating key via
 * `data-media-key`. Audio elements have an implicit ARIA role, and video
 * elements are queryable by their `data-media-type`.
 */

import type { MediaRef } from "@shanxi/shared";

/** A {@link MediaRef} that may carry an already-derived playable `src`. */
export interface PlayableMediaRef extends MediaRef {
  /** Pre-derived source URL; when present it overrides `baseUrl`/`resolveSrc`. */
  src?: string;
}

/** The `data-testid` shared by every rendered audio/video control. */
export const MEDIA_PLAYER_CONTROL_TESTID = "media-player-control";

/** Props for {@link MediaPlayer}. */
export interface MediaPlayerProps {
  /** A single media reference or a list of them; audio/video are rendered. */
  media: PlayableMediaRef | PlayableMediaRef[];
  /**
   * Media_Store origin (and optional base path) used to derive a source URL
   * from each ref's `key`. Ignored for refs that carry their own `src` or when
   * `resolveSrc` is provided.
   */
  baseUrl?: string;
  /**
   * Fully custom key→URL mapping. Takes precedence over `baseUrl`. Useful when
   * sources require signing or a non-trivial path scheme.
   */
  resolveSrc?: (ref: PlayableMediaRef) => string;
  /** Selected language used to resolve each asset's `alt` label, if present. */
  locale?: "zh" | "en";
  /** Optional accessible label for the group of playback controls. */
  ariaLabel?: string;
}

/** Media kinds that expose playback controls. */
type PlayableType = "audio" | "video";

function isPlayable(ref: MediaRef): ref is MediaRef & { type: PlayableType } {
  return ref.type === "audio" || ref.type === "video";
}

/** Join a base URL and an object key into a single source URL. */
function joinUrl(baseUrl: string, key: string): string {
  const trimmedBase = baseUrl.replace(/\/+$/, "");
  const trimmedKey = key.replace(/^\/+/, "");
  return trimmedBase.length > 0 ? `${trimmedBase}/${trimmedKey}` : trimmedKey;
}

/** Resolve the playable source URL for a single ref. */
function resolveSource(
  ref: PlayableMediaRef,
  baseUrl: string | undefined,
  resolveSrc: ((ref: PlayableMediaRef) => string) | undefined,
): string {
  if (resolveSrc) {
    return resolveSrc(ref);
  }
  if (ref.src !== undefined) {
    return ref.src;
  }
  if (baseUrl !== undefined) {
    return joinUrl(baseUrl, ref.key);
  }
  // No origin available; fall back to the bare key so the element still
  // renders a control (Req 5.4) rather than omitting it.
  return ref.key;
}

/** Resolve an accessible label for a ref, falling back to the default locale. */
function resolveLabel(
  ref: PlayableMediaRef,
  locale: "zh" | "en" | undefined,
): string | undefined {
  const alt = ref.alt;
  if (!alt) {
    return undefined;
  }
  if (locale === "en" && alt.en !== undefined && alt.en !== "") {
    return alt.en;
  }
  return alt.zh !== "" ? alt.zh : undefined;
}

/**
 * Render playback controls for every audio and video asset in `media`.
 *
 * Renders exactly one `controls` element per audio/video reference and nothing
 * when there are none, satisfying Req 5.4 / Property 8.
 */
export function MediaPlayer({
  media,
  baseUrl,
  resolveSrc,
  locale,
  ariaLabel,
}: MediaPlayerProps) {
  const refs = Array.isArray(media) ? media : [media];
  const playable = refs.filter(isPlayable);

  if (playable.length === 0) {
    return null;
  }

  return (
    <div
      className="media-player"
      role="group"
      aria-label={ariaLabel ?? "Media playback"}
      data-testid="media-player"
    >
      {playable.map((ref, index) => {
        const src = resolveSource(ref, baseUrl, resolveSrc);
        const label = resolveLabel(ref, locale);
        const key = `${ref.key}-${index}`;

        if (ref.type === "video") {
          return (
            <video
              key={key}
              className="media-player__control media-player__control--video"
              controls
              src={src}
              aria-label={label}
              data-testid={MEDIA_PLAYER_CONTROL_TESTID}
              data-media-type="video"
              data-media-key={ref.key}
            />
          );
        }

        return (
          <audio
            key={key}
            className="media-player__control media-player__control--audio"
            controls
            src={src}
            aria-label={label}
            data-testid={MEDIA_PLAYER_CONTROL_TESTID}
            data-media-type="audio"
            data-media-key={ref.key}
          />
        );
      })}
    </div>
  );
}
