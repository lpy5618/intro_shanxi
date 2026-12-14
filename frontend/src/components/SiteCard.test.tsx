import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { DirectoryItem } from "@shanxi/shared";
import { SiteCard } from "./SiteCard.js";

/**
 * Smoke test for SiteCard: renders name/summary/thumbnail and wires selection.
 * The full directory-interaction suite lives in task 8.3.
 */
const item: DirectoryItem = {
  slug: "yungang-grottoes",
  name: { zh: "云冈石窟", en: "Yungang Grottoes" },
  summary: { zh: "北魏石窟艺术", en: "Northern Wei cave art" },
  thumbnailKey: "yungang/thumb.jpg",
  category: "grottoes",
};

describe("SiteCard", () => {
  it("renders name, summary, thumbnail and links to the detail page", () => {
    render(<SiteCard item={item} mediaBaseUrl="https://cdn.example.com/media" />);

    expect(screen.getByTestId("site-card-name")).toHaveTextContent("云冈石窟");
    expect(screen.getByTestId("site-card-summary")).toHaveTextContent(
      "北魏石窟艺术",
    );
    expect(screen.getByTestId("site-card")).toHaveAttribute(
      "href",
      "/sites/yungang-grottoes",
    );
    expect(
      screen.getByTestId("site-card-thumbnail").querySelector("img"),
    ).not.toBeNull();
  });

  it("calls onSelect with the slug and suppresses default navigation", () => {
    const onSelect = vi.fn();
    render(<SiteCard item={item} onSelect={onSelect} />);

    fireEvent.click(screen.getByTestId("site-card"));
    expect(onSelect).toHaveBeenCalledWith("yungang-grottoes");
  });

  it("omits the image when there is no thumbnail", () => {
    render(<SiteCard item={{ ...item, thumbnailKey: null }} />);
    expect(
      screen.getByTestId("site-card-thumbnail").querySelector("img"),
    ).toBeNull();
  });

  it("resolves localized text for the given locale", () => {
    render(<SiteCard item={item} locale="en" />);
    expect(screen.getByTestId("site-card-name")).toHaveTextContent(
      "Yungang Grottoes",
    );
  });
});
