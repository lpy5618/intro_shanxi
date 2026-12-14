import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { WukongVideo } from "./WukongVideo.js";
import { SiteVideo } from "./SiteVideo.js";
import { wukongGameVideos, wukongVideoFindings } from "../content/wukongGameVideos.js";
import { wukongSites } from "../content/wukongSites.js";

afterEach(cleanup);
describe("Wukong game and reality videos", () => {
  it("keeps both players independent with unique IDs", () => {
    render(<><WukongVideo slug="jade-emperor-temple" locale="en" /><SiteVideo slug="jade-emperor-temple" locale="en" /></>);
    expect(document.querySelectorAll("iframe")).toHaveLength(0);
    fireEvent.click(screen.getByTestId("wukong-video-play"));
    expect(screen.getByTestId("wukong-video-embed").getAttribute("src")).toContain("rPPwsqfoy0w");
    expect(screen.getByTestId("wukong-video-embed").getAttribute("src")).toContain("&start=78&end=98");
    expect(screen.queryByTestId("site-video-embed")).toBeNull();
    expect(screen.getByTestId("wukong-video-type")).toHaveTextContent("2021 development");
    expect(screen.getByTestId("site-video-source")).toBeInTheDocument();
    const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("labels prerelease footage and provides illustrated evidence", () => {
    render(<WukongVideo slug="gaoping-tiefo-temple" locale="en" />);
    expect(screen.getByTestId("wukong-video-context")).toHaveTextContent("2021 development");
    expect(screen.getByRole("link", { name: "Illustrated reference & evidence" })).toHaveAttribute("href", wukongGameVideos["gaoping-tiefo-temple"].evidenceUrl);
  });
  it("resets the selected scene when navigating between sites using the same film", () => {
    const { rerender } = render(<WukongVideo slug="hanging-temple" locale="en" />);
    expect(screen.getByTestId("wukong-video-excerpt")).toHaveTextContent("11:36 - 11:46");
    fireEvent.click(screen.getByTestId("wukong-video-play"));
    rerender(<WukongVideo slug="xiaoxitian" locale="zh" />);
    expect(screen.queryByTestId("wukong-video-embed")).toBeNull();
    expect(screen.getByTestId("wukong-video-excerpt")).toHaveTextContent("10:28 - 10:56");
    fireEvent.click(screen.getByTestId("wukong-video-play"));
    expect(screen.getByTestId("wukong-video-embed").getAttribute("src")).toContain("&start=628&end=656");
  });
  it("does not associate unrelated sites with the game", () => {
    const { container } = render(<WukongVideo slug="pingyao-ancient-city" locale="en" />);
    expect(container).toBeEmptyDOMElement();
  });
  it("has bilingual sourced records for documented associations", () => {
    for (const [slug, clip] of Object.entries(wukongGameVideos)) {
      expect(wukongSites[slug]).toBeDefined();
      expect(clip.youtubeId).toMatch(/^[\w-]{11}$/);
      expect(clip.evidenceUrl).toMatch(/^https:\/\//);
      expect(clip.endSeconds).toBeGreaterThan(clip.startSeconds);
      expect(clip.startSeconds).toBeGreaterThanOrEqual(0);
      expect(clip.durationSeconds).toBe(clip.endSeconds - clip.startSeconds);
      expect(clip.sourceUrl).toContain(`&t=${clip.startSeconds}s`);
      expect(clip.relationship.en!.length).toBeGreaterThan(30);
      expect(clip.relationship.zh!.length).toBeGreaterThan(30);
    }
  });
  it.each(["yungang-grottoes", "chongfu-temple", "shuanglin-temple", "shanhua-temple"])("replaces the overview with a site-specific finding for %s", (slug) => {
    render(<WukongVideo slug={slug} locale="en" />);
    expect(screen.queryByTestId("wukong-video-play")).toBeNull();
    expect(screen.getByTestId("wukong-video-status")).toHaveTextContent(wukongVideoFindings[slug].text.en!);
    expect(screen.getByRole("link")).toHaveAttribute("href", wukongVideoFindings[slug].source);
  });
  it("labels promotional comparisons separately from actual development footage", () => {
    render(<WukongVideo slug="zhenguo-temple" locale="en" />);
    expect(screen.getByTestId("wukong-video-type")).toHaveTextContent("promotional comparison");
    expect(screen.getByTestId("wukong-video-context")).toHaveTextContent("No exact retail-game chapter");
  });
  it("offers clips or individual findings for every associated site", () => {
    expect(Object.keys(wukongGameVideos)).toHaveLength(8);
    for (const slug of Object.keys(wukongSites)) expect(Boolean(wukongGameVideos[slug]) !== Boolean(wukongVideoFindings[slug])).toBe(true);
  });
});
