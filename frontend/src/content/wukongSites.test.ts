import { describe, expect, it } from "vitest";
import { heritagePhotos } from "@shanxi/shared";
import { heritageGuides } from "./heritageGuides.js";
import { wukongSites } from "./wukongSites.js";

describe("verified Wukong connections", () => {
  it("links every reference to an illustrated guide and an authoritative source", () => {
    expect(Object.keys(wukongSites)).toHaveLength(12);
    for (const [slug, reference] of Object.entries(wukongSites)) {
      expect(heritageGuides[slug], slug).toBeDefined();
      expect(heritagePhotos[slug].length, slug).toBeGreaterThanOrEqual(3);
      expect(reference.text.zh).toBeTruthy();
      expect(reference.text.en).toBeTruthy();
      expect(new URL(reference.source).hostname).toMatch(/(?:gov\.cn|news\.cn|cctv\.cn|youtube\.com)$/);
    }
  });
  it("distinguishes character inspiration from official route stops", () => {
    expect(wukongSites["jade-emperor-temple"].kind).toBe("sculpture");
    expect(wukongSites["gaoping-tiefo-temple"].kind).toBe("sculpture");
    expect(wukongSites["shanhua-temple"].kind).toBe("route");
    expect(wukongSites["nanchan-temple"].kind).toBe("comparison");
    expect(wukongSites["foguang-temple"].kind).toBe("location");
    expect(wukongSites["pingyao-ancient-city"]).toBeUndefined();
  });
});
