import { describe, expect, it } from "vitest";
import { heritagePhotos } from "@shanxi/shared";
import { heritageVideos, formatVideoDuration } from "./heritageVideos.js";

describe("curated heritage videos", () => {
  it("provides a specific, attributed video and bilingual context for every site", () => {
    expect(Object.keys(heritageVideos).sort()).toEqual(Object.keys(heritagePhotos).sort());
    expect(new Set(Object.values(heritageVideos).map(video => video.sourceUrl)).size).toBe(21);
    for (const [slug, video] of Object.entries(heritageVideos)) {
      expect(video.title.en, slug).toBeTruthy();
      expect(video.title.zh, slug).toBeTruthy();
      expect(video.introduction.en?.split(/\s+/).length, slug).toBeGreaterThan(20);
      expect(video.introduction.zh, slug).toBeTruthy();
      const source = new URL(video.sourceUrl);
      expect(source.protocol).toBe("https:");
      expect(source.hostname).toMatch(/^(whc\.unesco\.org|tv\.cctv\.com|news\.cgtn\.com|www\.youtube\.com)$/);
      expect(source.pathname).not.toMatch(/search/);
      expect(video.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (video.youtubeId) expect(video.youtubeId).toMatch(/^[\w-]{11}$/);
      if (video.durationSeconds) expect(video.durationSeconds).toBeGreaterThan(0);
    }
  });
  it("does not mistake an English publication for confirmed English audio", () => {
    expect(heritageVideos["yungang-grottoes"].language).toBe("en");
    expect(heritageVideos["xiaoxitian"].language).toBe("en-source");
    expect(heritageVideos["nanchan-temple"].sourceUrl).toContain("cctv.com");
  });
  it("formats short and long durations", () => {
    expect(formatVideoDuration(55)).toBe("0:55");
    expect(formatVideoDuration(149)).toBe("2:29");
    expect(formatVideoDuration(880)).toBe("14:40");
  });
});
