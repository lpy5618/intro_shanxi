/**
 * Cross-cutting responsive / snapshot tests (task 13.1).
 *
 * These cover the responsive, mobile-first presentation acceptance criteria
 * (Req 4.1–4.4) plus below-the-fold lazy image loading (Req 10.3):
 *
 *  - 4.1 single-column layout with no horizontal scroll at ≤600px
 *  - 4.2 legible text and correctly scaled images across 320–1920px
 *  - 4.3 layout adjusts on orientation change (portrait ⇄ landscape)
 *  - 4.4 interactive controls provide touch targets of at least 44×44px
 *  - 10.3 below-the-fold images are deferred (native lazy loading)
 *
 * ## What jsdom can and cannot verify (IMPORTANT)
 * jsdom has NO layout engine: it does not apply stylesheets to produce real
 * box geometry, so `getBoundingClientRect()` returns zeros and there is no way
 * to measure real pixel widths, detect actual horizontal overflow, or confirm
 * a rendered control is physically ≥44×44px. These tests therefore verify the
 * responsive *contract* pragmatically:
 *
 *   - structure / markup that CSS renders as a single column (a single
 *     top-level list container rather than a multi-column grid in the DOM);
 *   - real interactive element types (anchors / inputs / selects) that carry
 *     the touch-target sizing, asserted via markup + snapshots;
 *   - `matchMedia`-driven behavior using a stub that evaluates width /
 *     orientation media queries against `window.innerWidth`/`innerHeight`;
 *   - the concrete, meaningful `loading="lazy"` attribute for lazy loading.
 *
 * Full pixel-level responsive validation (real overflow, measured 44×44 touch
 * targets, font legibility) requires a real browser engine (e.g. Playwright)
 * and is intentionally NOT set up here. Where a check can only be enforced by
 * CSS, we snapshot the markup and document that the guarantee is a CSS concern.
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import type { DirectoryItem, HeritageSite } from "@shanxi/shared";
import { SiteDirectory } from "./SiteDirectory.js";
import { SiteDetailPage } from "./SiteDetailPage.js";
import { SiteCard } from "./SiteCard.js";
import { MediaImage } from "./MediaImage.js";

// --- matchMedia stub + viewport helpers ---------------------------------
//
// jsdom does not implement window.matchMedia, so we install a minimal stub
// that evaluates (max-width|min-width|orientation) queries against the current
// window.innerWidth / window.innerHeight. This lets us assert matchMedia-driven
// responsive behavior deterministically without a real layout engine.

/** Evaluate a subset of CSS media features against the current window size. */
function evaluateQuery(query: string): boolean {
  const w = window.innerWidth;
  const h = window.innerHeight;

  const maxWidth = query.match(/max-width:\s*(\d+)px/);
  if (maxWidth && w > Number(maxWidth[1])) return false;

  const minWidth = query.match(/min-width:\s*(\d+)px/);
  if (minWidth && w < Number(minWidth[1])) return false;

  if (/orientation:\s*landscape/.test(query) && !(w >= h)) return false;
  if (/orientation:\s*portrait/.test(query) && !(h > w)) return false;

  return true;
}

/** Install the matchMedia stub on the jsdom window. */
function installMatchMedia(): void {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string): MediaQueryList =>
      ({
        matches: evaluateQuery(query),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  });
}

/** Set the (virtual) viewport size and fire a resize event, as a rotation would. */
function setViewport(width: number, height: number): void {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    writable: true,
    value: width,
  });
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: height,
  });
  window.dispatchEvent(new Event("resize"));
}

// --- Fixtures ------------------------------------------------------------

const directoryItems: DirectoryItem[] = [
  {
    slug: "yungang-grottoes",
    name: { zh: "云冈石窟", en: "Yungang Grottoes" },
    summary: { zh: "北魏石窟艺术", en: "Northern Wei cave art" },
    thumbnailKey: "yungang/thumb.jpg",
    category: "grottoes",
  },
  {
    slug: "pingyao-ancient-city",
    name: { zh: "平遥古城", en: "Pingyao Ancient City" },
    summary: { zh: "明清古城", en: "Ming-Qing walled town" },
    thumbnailKey: null,
    category: "city",
  },
  {
    slug: "mount-wutai",
    name: { zh: "五台山", en: "Mount Wutai" },
    summary: { zh: "佛教圣地", en: "Buddhist holy mountain" },
    thumbnailKey: "wutai/thumb.jpg",
    category: "mountain",
  },
];

const detailSite: HeritageSite = {
  _id: "1",
  slug: "yungang-grottoes",
  name: { zh: "云冈石窟", en: "Yungang Grottoes" },
  summary: { zh: "北魏石窟艺术", en: "Northern Wei cave art" },
  description: { zh: "云冈石窟的描述。", en: "Description of the Yungang Grottoes." },
  history: { zh: "北魏时期开凿。", en: "Carved during the Northern Wei." },
  location: { lat: 40.11, lng: 113.13, placeName: { zh: "大同", en: "Datong" } },
  category: "grottoes",
  media: [
    { key: "yungang/1.jpg", type: "image" },
    { key: "yungang/2.jpg", type: "image" },
    { key: "yungang/3.jpg", type: "image" },
  ],
  published: true,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
};

const MEDIA_BASE = "https://cdn.example.com/media";

beforeEach(() => {
  installMatchMedia();
  // Default to a common mobile portrait viewport unless a test overrides it.
  setViewport(375, 667);
});

afterEach(() => {
  cleanup();
});

// --- Req 10.3: lazy-loading of below-the-fold images ---------------------

describe("Req 10.3: below-the-fold images are lazily loaded", () => {
  it("renders every gallery image with loading=\"lazy\" (deferred until near viewport)", () => {
    render(<SiteDetailPage site={detailSite} locale="en" mediaBaseUrl={MEDIA_BASE} />);

    const gallery = screen.getByTestId("site-detail-gallery");
    const imgs = Array.from(gallery.querySelectorAll("img"));

    // One <img> per image reference, and each defers via native lazy loading.
    expect(imgs).toHaveLength(
      detailSite.media.filter((m) => m.type === "image").length,
    );
    for (const img of imgs) {
      expect(img.getAttribute("loading")).toBe("lazy");
    }
  });

  it("MediaImage defaults to lazy and opts out to eager for above-the-fold images", () => {
    const { rerender } = render(
      <MediaImage mediaKey="yungang/1.jpg" baseUrl={MEDIA_BASE} testId="lazy-default" />,
    );
    expect(screen.getByTestId("lazy-default-img").getAttribute("loading")).toBe("lazy");

    rerender(
      <MediaImage
        mediaKey="yungang/1.jpg"
        baseUrl={MEDIA_BASE}
        lazy={false}
        testId="lazy-default"
      />,
    );
    expect(screen.getByTestId("lazy-default-img").getAttribute("loading")).toBe("eager");
  });
});

// --- Req 4.4: touch-target sizing (≥44×44) -------------------------------

describe("Req 4.4: interactive controls are real, sizeable interactive elements", () => {
  // jsdom cannot measure pixels, so we assert the controls render as genuine
  // interactive elements (anchors/inputs/selects) — the elements CSS sizes to
  // ≥44×44px — and snapshot their markup. The physical 44×44px minimum is a
  // CSS concern verified in a real browser.
  it("renders the site card as a single interactive anchor", () => {
    render(<SiteCard item={directoryItems[0]} mediaBaseUrl={MEDIA_BASE} locale="en" />);

    const card = screen.getByTestId("site-card");
    expect(card.tagName).toBe("A");
    // The whole card is one touch target with an accessible name.
    expect(card).toHaveAttribute("aria-label", "Yungang Grottoes");
    expect(card).toMatchSnapshot();
  });

  it("renders directory search + category as native input/select controls", () => {
    render(<SiteDirectory sites={directoryItems} locale="en" />);

    const search = screen.getByTestId("site-directory-search");
    const category = screen.getByTestId("site-directory-category");
    expect(search.tagName).toBe("INPUT");
    expect(category.tagName).toBe("SELECT");

    // Snapshot the control cluster; ≥44×44 sizing is enforced by CSS.
    expect(
      screen.getByTestId("site-directory").querySelector(".site-directory__controls"),
    ).toMatchSnapshot();
  });
});

// --- Req 4.1: single-column layout, no horizontal scroll at ≤600px -------

describe("Req 4.1: single-column layout with no horizontal scrolling at ≤600px", () => {
  it("matches the max-width:600px query and renders a single top-level list container", () => {
    setViewport(600, 800);

    render(<SiteDirectory sites={directoryItems} locale="en" />);

    // matchMedia-driven contract: the mobile breakpoint is active at 600px.
    expect(window.matchMedia("(max-width: 600px)").matches).toBe(true);

    // Structure CSS renders as a single column: exactly one list container,
    // holding one list item per site (a vertical stack, not a DOM grid).
    const lists = screen.getAllByTestId("site-directory-list");
    expect(lists).toHaveLength(1);
    expect(lists[0].tagName).toBe("UL");
    expect(lists[0].querySelectorAll(":scope > li")).toHaveLength(
      directoryItems.length,
    );

    // Snapshot the mobile directory structure. Absence of horizontal scroll is
    // a CSS guarantee (single column, max-width:100%) not measurable in jsdom.
    expect(screen.getByTestId("site-directory")).toMatchSnapshot();
  });
});

// --- Req 4.2: legibility / image scaling across 320–1920px ---------------

describe("Req 4.2: content renders across viewport widths from 320 to 1920px", () => {
  const widths = [320, 600, 1024, 1920];

  for (const width of widths) {
    it(`renders directory + detail structure at ${width}px`, () => {
      setViewport(width, Math.round(width * 1.4));

      const { unmount } = render(
        <SiteDirectory sites={directoryItems} locale="en" />,
      );
      // The directory and its cards render at every width (content is legible
      // and present; the DOM structure does not collapse at small widths).
      expect(screen.getByTestId("site-directory")).toBeInTheDocument();
      expect(screen.getAllByTestId("site-card")).toHaveLength(directoryItems.length);
      expect(screen.getByTestId("site-directory")).toMatchSnapshot(
        `directory@${width}`,
      );
      unmount();

      render(<SiteDetailPage site={detailSite} locale="en" mediaBaseUrl={MEDIA_BASE} />);
      // The detail page renders its name and a scaled image gallery at every
      // width; images carry no fixed layout width so CSS scales them fluidly.
      expect(screen.getByTestId("site-detail-name").textContent).toBe("Yungang Grottoes");
      const galleryImgs = screen
        .getByTestId("site-detail-gallery")
        .querySelectorAll("img");
      expect(galleryImgs).toHaveLength(3);
      for (const img of Array.from(galleryImgs)) {
        // Images are not given a hard-coded layout width, so they scale to the
        // container (correct scaling per Req 4.2 is finalized by CSS).
        expect(img.getAttribute("width")).toBeNull();
      }
      expect(screen.getByTestId("site-detail")).toMatchSnapshot(`detail@${width}`);
    });
  }
});

// --- Req 4.3: orientation change (portrait ⇄ landscape) ------------------

describe("Req 4.3: layout adjusts when orientation changes", () => {
  it("keeps rendering content and reflects the new orientation on rotation", () => {
    // Portrait phone.
    setViewport(390, 844);
    render(<SiteDetailPage site={detailSite} locale="en" mediaBaseUrl={MEDIA_BASE} />);

    expect(window.matchMedia("(orientation: portrait)").matches).toBe(true);
    expect(window.matchMedia("(orientation: landscape)").matches).toBe(false);
    expect(screen.getByTestId("site-detail-name")).toBeInTheDocument();
    const portraitImgCount = screen
      .getByTestId("site-detail-gallery")
      .querySelectorAll("img").length;

    // Rotate to landscape (swap width/height) and fire the resize event.
    setViewport(844, 390);

    // Orientation query flips; the layout follows the new viewport width.
    expect(window.matchMedia("(orientation: landscape)").matches).toBe(true);
    expect(window.matchMedia("(orientation: portrait)").matches).toBe(false);
    // The mobile breakpoint no longer matches at the wider landscape width.
    expect(window.matchMedia("(max-width: 600px)").matches).toBe(false);

    // Content survives the rotation with the same gallery (structure adapts via
    // CSS to the new width; the DOM content is preserved).
    expect(screen.getByTestId("site-detail-name")).toBeInTheDocument();
    expect(
      screen.getByTestId("site-detail-gallery").querySelectorAll("img"),
    ).toHaveLength(portraitImgCount);
  });
});
