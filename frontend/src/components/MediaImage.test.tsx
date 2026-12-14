/**
 * Unit / example tests for media loading and source derivation (task 7.5).
 *
 * These cover two acceptance criteria for the Media_Store (design "MediaImage"
 * component):
 *
 *  - Req 5.2: WHILE an image is loading, a loading placeholder is displayed.
 *    We assert `media-image-loading` is present on first render, before any
 *    `load`/`error` event fires, and that it disappears once the image loads.
 *  - Req 5.1: media sources are derived from Media_Store keys. We assert the
 *    rendered `<img>` src equals `mediaUrl(baseUrl, mediaKey)`, and directly
 *    unit-test the `mediaUrl` helper's base+key joining, slash handling, and
 *    http/data passthrough.
 *
 * We additionally cover the error transition (Req 5.3): after an `error` event
 * the fallback placeholder replaces the loading placeholder and image.
 *
 * All tests are deterministic and DOM-only under jsdom; load/error events are
 * driven explicitly via `fireEvent` since jsdom never actually fetches images.
 */

import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MediaImage, mediaUrl } from "./MediaImage.js";

afterEach(() => {
  cleanup();
});

describe("MediaImage loading lifecycle (Req 5.2, 5.3)", () => {
  it("shows the loading placeholder before any load/error event fires", () => {
    render(<MediaImage mediaKey="yungang/thumb.jpg" baseUrl="https://cdn.example/media" />);

    // Req 5.2: the loading placeholder is present while the image loads.
    expect(screen.getByTestId("media-image-loading")).toBeInTheDocument();
    // The <img> is mounted (so its load/error events can fire) but hidden.
    const img = screen.getByTestId("media-image-img");
    expect(img).toBeInTheDocument();
    expect(img).toHaveStyle({ visibility: "hidden" });
    // No fallback yet.
    expect(screen.queryByTestId("media-image-fallback")).not.toBeInTheDocument();
  });

  it("hides the loading placeholder once the image loads", () => {
    render(<MediaImage mediaKey="yungang/thumb.jpg" baseUrl="https://cdn.example/media" />);

    const img = screen.getByTestId("media-image-img");
    fireEvent.load(img);

    // Loading placeholder gone; image now visible; still no fallback.
    expect(screen.queryByTestId("media-image-loading")).not.toBeInTheDocument();
    expect(screen.getByTestId("media-image-img")).toBeInTheDocument();
    expect(screen.getByTestId("media-image-img")).not.toHaveStyle({
      visibility: "hidden",
    });
    expect(screen.queryByTestId("media-image-fallback")).not.toBeInTheDocument();
  });

  it("replaces the placeholder and image with a fallback on error (Req 5.3)", () => {
    render(
      <MediaImage
        mediaKey="yungang/missing.jpg"
        baseUrl="https://cdn.example/media"
        alt="Yungang Grottoes"
      />,
    );

    const img = screen.getByTestId("media-image-img");
    fireEvent.error(img);

    // The loading placeholder and the <img> are gone; the fallback appears.
    expect(screen.queryByTestId("media-image-loading")).not.toBeInTheDocument();
    expect(screen.queryByTestId("media-image-img")).not.toBeInTheDocument();
    expect(screen.getByTestId("media-image-fallback")).toBeInTheDocument();
  });
});

describe("MediaImage source derivation (Req 5.1)", () => {
  it("resets only for a different source and preserves completed cached loads", () => {
    const { rerender } = render(<MediaImage mediaKey="first.jpg" />);
    fireEvent.load(screen.getByTestId("media-image-img"));
    expect(screen.getByTestId("media-image-img")).not.toHaveStyle({ visibility: "hidden" });
    rerender(<MediaImage mediaKey="first.jpg" alt="Updated caption" />);
    expect(screen.queryByTestId("media-image-loading")).toBeNull();
    rerender(<MediaImage mediaKey="second.jpg" />);
    expect(screen.getByTestId("media-image-loading")).toBeInTheDocument();
    fireEvent.load(screen.getByTestId("media-image-img"));
    expect(screen.queryByTestId("media-image-loading")).toBeNull();
    expect(screen.getByTestId("media-image-img")).not.toHaveStyle({ visibility: "hidden" });
  });

  it("derives the img src from baseUrl + mediaKey via mediaUrl", () => {
    const baseUrl = "https://cdn.example/media";
    const mediaKey = "pingyao/gallery/1.jpg";
    render(<MediaImage mediaKey={mediaKey} baseUrl={baseUrl} />);

    const img = screen.getByTestId("media-image-img") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(mediaUrl(baseUrl, mediaKey));
    // The rendered element exposes the Media_Store key for gallery targeting.
    expect(img).toHaveAttribute("data-media-key", mediaKey);
  });

  it("uses a pre-resolved src when provided, overriding base+key derivation", () => {
    const src = "https://other.example/preresolved.png";
    render(
      <MediaImage mediaKey="ignored/key.jpg" baseUrl="https://cdn.example/media" src={src} />,
    );

    const img = screen.getByTestId("media-image-img") as HTMLImageElement;
    expect(img.getAttribute("src")).toBe(src);
    expect(img).toHaveAttribute("data-media-key", "ignored/key.jpg");
  });
});

describe("mediaUrl helper (Req 5.1)", () => {
  it("keeps bundled photos rooted when a detail route is opened directly", () => {
    expect(mediaUrl("/", "sites/yungang-grottoes/photo-01.jpg")).toBe("/sites/yungang-grottoes/photo-01.jpg");
  });
  it("joins base and key with exactly one slash", () => {
    expect(mediaUrl("https://cdn.example/media", "yungang/thumb.jpg")).toBe(
      "https://cdn.example/media/yungang/thumb.jpg",
    );
  });

  it("collapses a trailing slash on the base", () => {
    expect(mediaUrl("https://cdn.example/media/", "yungang/thumb.jpg")).toBe(
      "https://cdn.example/media/yungang/thumb.jpg",
    );
  });

  it("collapses a leading slash on the key", () => {
    expect(mediaUrl("https://cdn.example/media", "/yungang/thumb.jpg")).toBe(
      "https://cdn.example/media/yungang/thumb.jpg",
    );
  });

  it("collapses both a trailing base slash and a leading key slash", () => {
    expect(mediaUrl("https://cdn.example/media/", "/yungang/thumb.jpg")).toBe(
      "https://cdn.example/media/yungang/thumb.jpg",
    );
  });

  it("returns the key unchanged when base is empty", () => {
    expect(mediaUrl("", "yungang/thumb.jpg")).toBe("yungang/thumb.jpg");
  });

  it("passes through absolute http/https URLs unchanged", () => {
    expect(mediaUrl("https://cdn.example/media", "http://img.example/a.png")).toBe(
      "http://img.example/a.png",
    );
    expect(mediaUrl("https://cdn.example/media", "https://img.example/a.png")).toBe(
      "https://img.example/a.png",
    );
  });

  it("passes through data URLs unchanged", () => {
    const dataUrl = "data:image/png;base64,iVBORw0KGgo=";
    expect(mediaUrl("https://cdn.example/media", dataUrl)).toBe(dataUrl);
  });
});
