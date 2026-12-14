import { describe, it, expect, afterEach } from "vitest";
import { render, fireEvent, cleanup, within } from "@testing-library/react";
import fc from "fast-check";
import { MediaImage } from "./MediaImage.js";

/**
 * Property-based test for Property 7 of the Shanxi Heritage Website design.
 *
 * Feature: shanxi-heritage-website, Property 7: Media failure resilience
 *
 * For any image gallery and any subset of its assets that fail to load, each
 * failed asset SHALL be replaced by a fallback placeholder and all non-media
 * page content SHALL still render, regardless of how many assets failed.
 *
 * Failure handling in {@link MediaImage} is entirely per-instance, so this
 * property renders a gallery of independent MediaImage components alongside
 * fixed non-media content, fails an arbitrary subset via `error` events, and
 * asserts: (a) each failed asset shows its fallback placeholder and drops its
 * `<img>`, (b) each surviving asset keeps its `<img>` and shows no fallback,
 * and (c) the non-media content is present no matter how many failed.
 *
 * Validates: Requirements 5.3
 */

// --- Constants ----------------------------------------------------------

const NON_MEDIA_TITLE_TESTID = "gallery-title";
const NON_MEDIA_BODY_TESTID = "gallery-body";
const GALLERY_BASE_URL = "https://cdn.example/media";

// --- Generators ---------------------------------------------------------

/** A Media_Store (S3) object key for a gallery image. */
const keyArb: fc.Arbitrary<string> = fc
  .string({ minLength: 1, maxLength: 20 })
  .map((s) => `gallery/${s.replace(/\s+/g, "-")}.jpg`)
  .filter((k) => k.length > "gallery/.jpg".length);

/** One gallery asset plus whether it should fail to load this iteration. */
const assetArb = fc.record({
  key: keyArb,
  fails: fc.boolean(),
});

/**
 * A gallery of any composition: empty, all-failing, all-loading, or a mix.
 * The `fails` flags describe an arbitrary subset of failing assets.
 */
const galleryArb = fc.array(assetArb, { minLength: 0, maxLength: 8 });

// --- Test harness -------------------------------------------------------

/** Deterministic per-asset test-id prefix so each image can be targeted. */
function assetTestId(index: number): string {
  return `gallery-item-${index}`;
}

/** Renders the non-media content plus one MediaImage per gallery asset. */
function Gallery({ assets }: { assets: Array<{ key: string; fails: boolean }> }) {
  return (
    <section>
      <h2 data-testid={NON_MEDIA_TITLE_TESTID}>Heritage Gallery</h2>
      <p data-testid={NON_MEDIA_BODY_TESTID}>
        A description that must render regardless of media failures.
      </p>
      <div data-testid="gallery-grid">
        {assets.map((asset, index) => (
          <MediaImage
            key={`${index}-${asset.key}`}
            mediaKey={asset.key}
            baseUrl={GALLERY_BASE_URL}
            testId={assetTestId(index)}
          />
        ))}
      </div>
    </section>
  );
}

// --- Property -----------------------------------------------------------

describe("Property 7: Media failure resilience", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows a fallback for each failed asset while all non-media content still renders", () => {
    fc.assert(
      fc.property(galleryArb, (assets) => {
        const { container, unmount } = render(<Gallery assets={assets} />);

        try {
          const scope = within(container);

          // Fail exactly the arbitrary subset of assets marked `fails`.
          assets.forEach((asset, index) => {
            if (asset.fails) {
              fireEvent.error(scope.getByTestId(`${assetTestId(index)}-img`));
            }
          });

          // (a)/(b) Per-asset outcome: failed => fallback present, img gone;
          //         survivor => img present, no fallback.
          assets.forEach((asset, index) => {
            const prefix = assetTestId(index);
            if (asset.fails) {
              expect(scope.getByTestId(`${prefix}-fallback`)).toBeInTheDocument();
              expect(scope.queryByTestId(`${prefix}-img`)).not.toBeInTheDocument();
            } else {
              expect(scope.getByTestId(`${prefix}-img`)).toBeInTheDocument();
              expect(scope.queryByTestId(`${prefix}-fallback`)).not.toBeInTheDocument();
            }
          });

          // The number of fallbacks equals the size of the failing subset.
          const failCount = assets.filter((a) => a.fails).length;
          expect(scope.queryAllByTestId(/-fallback$/)).toHaveLength(failCount);

          // (c) Non-media content renders regardless of how many assets failed.
          expect(scope.getByTestId(NON_MEDIA_TITLE_TESTID)).toBeInTheDocument();
          expect(scope.getByTestId(NON_MEDIA_BODY_TESTID)).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: 100 },
    );
  });
});
