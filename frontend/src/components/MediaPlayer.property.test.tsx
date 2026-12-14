import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import fc from "fast-check";
import type { MediaRef, LocalizedText } from "@shanxi/shared";
import { MediaPlayer, MEDIA_PLAYER_CONTROL_TESTID } from "./MediaPlayer.js";

/**
 * Property-based test for Property 8 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 8: Media playback controls presence
 *
 * For any Heritage_Site containing audio or video media references, the
 * Site_Detail_Page SHALL render a playback control for each such asset. Image
 * references carry no playback control, so the number of rendered controls must
 * equal exactly the number of audio + video references in the input.
 *
 * Validates: Requirements 5.4
 */

// --- Generators ---------------------------------------------------------

/** An S3-style object key for a media asset. */
const keyArb: fc.Arbitrary<string> = fc
  .string({ minLength: 1, maxLength: 24 })
  .map((s) => `media/${s.replace(/\s+/g, "-")}.bin`)
  .filter((k) => k.length > "media/.bin".length);

/** Optional localized alt text; `zh` always present when the object exists. */
const localizedTextArb: fc.Arbitrary<LocalizedText> = fc.record(
  {
    zh: fc.string({ minLength: 0, maxLength: 20 }),
    en: fc.option(fc.string({ minLength: 0, maxLength: 20 }), { nil: undefined }),
  },
  { requiredKeys: ["zh"] },
);

/** A single media reference mixing image / audio / video kinds. */
const mediaRefArb: fc.Arbitrary<MediaRef> = fc.record(
  {
    key: keyArb,
    type: fc.constantFrom<MediaRef["type"]>("image", "audio", "video"),
    alt: fc.option(localizedTextArb, { nil: undefined }),
    isThumbnail: fc.option(fc.boolean(), { nil: undefined }),
  },
  { requiredKeys: ["key", "type"] },
);

/**
 * A media array of any composition, including empty and image-only cases so
 * the zero-control path is exercised too.
 */
const mediaArrayArb: fc.Arbitrary<MediaRef[]> = fc.array(mediaRefArb, {
  minLength: 0,
  maxLength: 8,
});

const baseUrlArb: fc.Arbitrary<string> = fc.constantFrom(
  "https://cdn.example.com",
  "https://cdn.example.com/",
  "https://media.shanxi-heritage.org/assets",
);

// --- Property -----------------------------------------------------------

describe("Property 8: Media playback controls presence", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders exactly one playback control per audio/video reference", () => {
    fc.assert(
      fc.property(mediaArrayArb, baseUrlArb, (media, baseUrl) => {
        const audioCount = media.filter((m) => m.type === "audio").length;
        const videoCount = media.filter((m) => m.type === "video").length;
        const playableCount = audioCount + videoCount;

        const { queryAllByTestId, unmount } = render(
          <MediaPlayer media={media} baseUrl={baseUrl} />,
        );

        try {
          const controls = queryAllByTestId(MEDIA_PLAYER_CONTROL_TESTID);
          // A playback control is rendered for EACH audio/video asset and no
          // control is rendered for image assets (Req 5.4 / Property 8).
          expect(controls).toHaveLength(playableCount);

          // Per-asset check: control kinds match the audio/video counts exactly.
          const renderedAudio = controls.filter(
            (el) => el.getAttribute("data-media-type") === "audio",
          ).length;
          const renderedVideo = controls.filter(
            (el) => el.getAttribute("data-media-type") === "video",
          ).length;
          expect(renderedAudio).toBe(audioCount);
          expect(renderedVideo).toBe(videoCount);
        } finally {
          // Clean up this iteration's DOM before the next generated input.
          unmount();
        }
      }),
      { numRuns: 100 },
    );
  });
});
