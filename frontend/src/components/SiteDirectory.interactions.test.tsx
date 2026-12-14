import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import type { DirectoryItem } from "@shanxi/shared";
import { SiteDirectory } from "./SiteDirectory.js";

/**
 * Directory-interaction unit tests (task 8.3). These are example/unit tests
 * (NOT property tests) exercising the interactive behaviors of SiteDirectory
 * against a controlled `sites` prop so no network is involved:
 *  - card-click navigation forwards the selected slug (Req 1.3);
 *  - the empty-directory state shows a message and omits the list (Req 1.4);
 *  - an active search/filter with zero matches shows the no-matches message
 *    and omits the list (Req 8.3).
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

afterEach(cleanup);

describe("SiteDirectory interactions", () => {
  it("combines the Wukong topic with category and restores the complete directory", () => {
    render(<SiteDirectory sites={items} />);
    fireEvent.click(screen.getByTestId("wukong-filter"));
    expect(screen.getByTestId("wukong-filter")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByTestId("site-card")).toHaveLength(1);
    expect(screen.getByTestId("site-card")).toHaveAttribute("data-slug", "yungang-grottoes");
    fireEvent.change(screen.getByTestId("site-directory-category"), { target: { value: "city" } });
    expect(screen.getByTestId("site-directory-no-matches")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "全部名胜" }));
    expect(screen.getByTestId("site-card")).toHaveAttribute("data-slug", "pingyao-ancient-city");
    fireEvent.change(screen.getByTestId("site-directory-category"), { target: { value: "" } });
    expect(screen.getAllByTestId("site-card")).toHaveLength(2);
  });

  it.each(["悟空", "黑神话：悟空", "Black Myth: Wukong"])("recognizes the thematic search %s", (query) => {
    render(<SiteDirectory sites={items} />);
    fireEvent.change(screen.getByTestId("site-directory-search"), { target: { value: query } });
    expect(screen.getAllByTestId("site-card")).toHaveLength(1);
    expect(screen.getByTestId("site-card")).toHaveAttribute("data-slug", "yungang-grottoes");
  });

  describe("card-click navigation (Req 1.3)", () => {
    it("calls onSelectSite with the slug of the clicked card", () => {
      const onSelectSite = vi.fn();
      render(<SiteDirectory sites={items} onSelectSite={onSelectSite} />);

      const cards = screen.getAllByTestId("site-card");
      fireEvent.click(cards[0]);

      expect(onSelectSite).toHaveBeenCalledTimes(1);
      expect(onSelectSite).toHaveBeenCalledWith("yungang-grottoes");
    });

    it("forwards the correct slug when a different card is clicked", () => {
      const onSelectSite = vi.fn();
      render(<SiteDirectory sites={items} onSelectSite={onSelectSite} />);

      // Second card corresponds to Pingyao.
      fireEvent.click(screen.getAllByTestId("site-card")[1]);

      expect(onSelectSite).toHaveBeenCalledWith("pingyao-ancient-city");
    });
  });

  describe("empty-directory state (Req 1.4)", () => {
    it("shows the empty message and omits the list when there are no sites", () => {
      render(<SiteDirectory sites={[]} />);

      expect(screen.getByTestId("site-directory-empty")).toBeInTheDocument();
      expect(screen.queryByTestId("site-directory-list")).toBeNull();
      // No cards and no no-matches message either — this is the empty state,
      // not a zero-result filter.
      expect(screen.queryByTestId("site-card")).toBeNull();
      expect(screen.queryByTestId("site-directory-no-matches")).toBeNull();
    });
  });

  describe("zero-result filter message (Req 8.3)", () => {
    it("shows the no-matches message and omits the list for a non-matching search", () => {
      render(<SiteDirectory sites={items} />);

      // Sanity: the full list renders before filtering.
      expect(screen.getByTestId("site-directory-list")).toBeInTheDocument();

      fireEvent.change(screen.getByTestId("site-directory-search"), {
        target: { value: "no-such-heritage-site" },
      });

      expect(
        screen.getByTestId("site-directory-no-matches"),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("site-directory-list")).toBeNull();
      // The empty-directory state must NOT be shown — sites do exist.
      expect(screen.queryByTestId("site-directory-empty")).toBeNull();
    });

    it("shows the no-matches message when a category filter matches nothing alongside the query", () => {
      render(<SiteDirectory sites={items} />);

      // Select the "city" category (only Pingyao) then search for a term that
      // only appears in the grottoes entry — the combination matches nothing.
      fireEvent.change(screen.getByTestId("site-directory-category"), {
        target: { value: "city" },
      });
      fireEvent.change(screen.getByTestId("site-directory-search"), {
        target: { value: "Yungang" },
      });

      expect(
        screen.getByTestId("site-directory-no-matches"),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("site-directory-list")).toBeNull();
    });
  });
});
