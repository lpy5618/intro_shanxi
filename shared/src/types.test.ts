import { describe, it, expect } from "vitest";
import fc from "fast-check";
import type { HeritageSite } from "./index.js";

/**
 * Smoke tests for the shared workspace: confirms the Vitest runner, the jsdom
 * environment, and fast-check are all wired correctly, and that the shared
 * domain types are usable as designed. These are foundational sanity checks;
 * the real property tests (P1-P12) are added by later tasks.
 */
describe("shared workspace setup", () => {
  it("constructs a HeritageSite matching the design data model", () => {
    const site: HeritageSite = {
      _id: "000000000000000000000001",
      slug: "yungang-grottoes",
      name: { zh: "云冈石窟", en: "Yungang Grottoes" },
      summary: { zh: "北魏石窟艺术。" },
      description: { zh: "描述" },
      history: { zh: "历史背景" },
      location: { lat: 40.11, lng: 113.13 },
      category: "grottoes",
      media: [{ key: "yungang/cover.jpg", type: "image", isThumbnail: true }],
      published: true,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    };

    expect(site.name.zh).toBe("云冈石窟");
    expect(site.name.en).toBe("Yungang Grottoes");
    expect(site.summary.en).toBeUndefined();
    expect(site.media[0].isThumbnail).toBe(true);
    expect(site.published).toBe(true);
  });

  it("runs fast-check property checks (>=100 iterations)", () => {
    fc.assert(
      fc.property(fc.integer(), fc.integer(), (a, b) => {
        expect(a + b).toBe(b + a);
      }),
      { numRuns: 100 },
    );
  });
});
