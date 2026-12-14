import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import type { DirectoryItem } from "@shanxi/shared";
import { SiteDirectory } from "./SiteDirectory.js";

/**
 * Smoke test for SiteDirectory. The full directory-interaction suite
 * (card-click navigation, empty-directory state, zero-result filter message)
 * lives in task 8.3.
 */
const items: DirectoryItem[] = [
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
];

describe("SiteDirectory", () => {
  it("uses public-facing branding in both languages", () => {
    const { rerender } = render(<SiteDirectory sites={items} locale="en" />);
    expect(screen.getByText("Explore Shanxi")).toBeInTheDocument();
    expect(screen.queryByText(/for colleagues/i)).toBeNull();
    expect(screen.queryByText(/my home province/i)).toBeNull();
    rerender(<SiteDirectory sites={items} locale="zh" />);
    expect(screen.getByText("探索山西")).toBeInTheDocument();
    expect(screen.queryByText(/给同事/)).toBeNull();
  });

  it("renders a card for each published site (controlled)", () => {
    render(<SiteDirectory sites={items} />);

    expect(screen.getByTestId("site-directory-list")).toBeInTheDocument();
    expect(screen.getAllByTestId("site-card")).toHaveLength(2);
  });

  it("shows the empty state and omits the list when there are no sites", () => {
    render(<SiteDirectory sites={[]} />);

    expect(screen.getByTestId("site-directory-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("site-directory-list")).toBeNull();
  });

  it("loads sites from an injected fetcher", async () => {
    render(<SiteDirectory fetchSites={() => Promise.resolve(items)} />);

    // A loading indicator shows first, then the list resolves.
    expect(screen.getByTestId("site-directory-loading")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId("site-directory-list")).toBeInTheDocument(),
    );
    expect(screen.getAllByTestId("site-card")).toHaveLength(2);
  });
});
