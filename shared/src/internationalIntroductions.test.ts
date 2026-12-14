import { describe, expect, it } from "vitest";
import { heritagePhotos } from "./heritagePhotos.js";
import { internationalIntroductions } from "./internationalIntroductions.js";

describe("first-time international readers", () => {
  it("provides plain-English orientation and history for all illustrated sites", () => {
    expect(Object.keys(internationalIntroductions).sort()).toEqual(Object.keys(heritagePhotos).sort());
    for (const [slug, content] of Object.entries(internationalIntroductions)) {
      expect(content.description, slug).toMatch(/Shanxi/);
      expect(content.description.split(/\s+/).length, slug).toBeGreaterThan(60);
      expect(content.history.split(/\s+/).length, slug).toBeGreaterThan(55);
      expect(content.summary.length, slug).toBeLessThan(160);
    }
  });
  it("explains unfamiliar terms and distinguishes original buildings from reconstructions", () => {
    expect(internationalIntroductions["jade-emperor-temple"].description).toContain("divisions of the sky");
    expect(internationalIntroductions["wooden-pagoda-of-yingxian"].description).toContain("A pagoda is");
    expect(internationalIntroductions["guanque-tower"].description).toContain("reconstruction");
    expect(internationalIntroductions["nanchan-temple"].history).toContain("782");
  });
});
