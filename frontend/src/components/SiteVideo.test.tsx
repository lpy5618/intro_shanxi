import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SiteVideo } from "./SiteVideo.js";

afterEach(cleanup);
describe("site video experience", () => {
  it("loads the external player only after an explicit click and keeps a source fallback", () => {
    render(<SiteVideo slug="yungang-grottoes" locale="en" />);
    expect(screen.queryByTestId("site-video-embed")).toBeNull();
    expect(screen.getByTestId("site-video-source")).toHaveAttribute("href", "https://whc.unesco.org/en/documents/125676");
    fireEvent.click(screen.getByTestId("site-video-play"));
    expect(screen.getByTestId("site-video-embed")).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/IeAG_1Z8Czk?autoplay=1&rel=0&cc_lang_pref=en");
    expect(screen.getByTestId("site-video-source")).toBeInTheDocument();
  });
  it("uses a direct publisher link when no supported embed is available", () => {
    render(<SiteVideo slug="xiaoxitian" locale="en" />);
    expect(screen.queryByTestId("site-video-play")).toBeNull();
    expect(screen.getByTestId("site-video-open")).toHaveAttribute("target", "_blank");
    expect(screen.getByTestId("site-video-open").getAttribute("href")).toContain("news.cgtn.com");
    expect(screen.getByTestId("site-video-language")).toHaveTextContent("Audio/subtitles may vary");
  });
  it("shows Chinese language limitations and bilingual context", () => {
    const { rerender } = render(<SiteVideo slug="shuanglin-temple" locale="en" />);
    expect(screen.getByTestId("site-video-language")).toHaveTextContent("English subtitles not confirmed");
    rerender(<SiteVideo slug="shuanglin-temple" locale="zh" />);
    expect(screen.getByTestId("site-video-language")).toHaveTextContent("中文节目");
    expect(screen.getByRole("heading")).toHaveTextContent("双林寺");
  });
  it("resets playback when navigating to another site", () => {
    const { rerender } = render(<SiteVideo slug="yungang-grottoes" locale="en" />);
    fireEvent.click(screen.getByTestId("site-video-play"));
    rerender(<SiteVideo slug="mount-wutai" locale="en" />);
    expect(screen.queryByTestId("site-video-embed")).toBeNull();
    expect(screen.getByTestId("site-video-play")).toBeInTheDocument();
  });
  it("does not invent videos for unknown content", () => {
    const { container } = render(<SiteVideo slug="unknown-site" locale="en" />);
    expect(container).toBeEmptyDOMElement();
  });
});
