import { describe, it, expect } from "vitest";
import { makeSlug, isValidSlug, applySiteUpdate } from "./index.js";
import type { HeritageSite } from "./index.js";

/**
 * Smoke tests for the slug module. The full property test for slug uniqueness
 * and stability (Property 4) is added by task 2.2.
 */
describe("makeSlug", () => {
  it("lowercases, collapses non-alphanumerics, and trims hyphens", () => {
    expect(makeSlug("Yungang Grottoes")).toBe("yungang-grottoes");
    expect(makeSlug("  Pingyao   Ancient  City!! ")).toBe("pingyao-ancient-city");
    expect(makeSlug("Qiao Family Compound (乔家大院)")).toBe("qiao-family-compound");
  });

  it("transliterates accented Latin characters to their base form", () => {
    expect(makeSlug("Café Résumé")).toBe("cafe-resume");
  });

  it("returns empty string when no alphanumeric characters remain", () => {
    expect(makeSlug("！！！")).toBe("");
    expect(makeSlug("---")).toBe("");
  });

  it("produces valid slugs for names containing alphanumerics", () => {
    for (const name of ["Mount Wutai", "Yingxian Wooden Pagoda 2", "A"]) {
      expect(isValidSlug(makeSlug(name))).toBe(true);
    }
  });
});

describe("isValidSlug", () => {
  it("accepts lowercase alphanumerics joined by single hyphens", () => {
    expect(isValidSlug("jinci-temple")).toBe(true);
    expect(isValidSlug("mianshan")).toBe(true);
    expect(isValidSlug("guanque-tower-2")).toBe(true);
  });

  it("rejects empty, uppercase, and malformed slugs", () => {
    expect(isValidSlug("")).toBe(false);
    expect(isValidSlug("Jinci-Temple")).toBe(false);
    expect(isValidSlug("-leading")).toBe(false);
    expect(isValidSlug("trailing-")).toBe(false);
    expect(isValidSlug("double--hyphen")).toBe(false);
    expect(isValidSlug("has space")).toBe(false);
  });
});

describe("applySiteUpdate", () => {
  const base: HeritageSite = {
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

  it("applies content updates without changing the slug", () => {
    const updated = applySiteUpdate(base, {
      summary: { zh: "更新的摘要" },
      published: false,
    });
    expect(updated.summary.zh).toBe("更新的摘要");
    expect(updated.published).toBe(false);
    expect(updated.slug).toBe("yungang-grottoes");
  });

  it("never rewrites the slug even if one is smuggled in", () => {
    const updated = applySiteUpdate(base, {
      // Cast to bypass the type exclusion of `slug`.
      ...({ slug: "hacked-slug" } as Record<string, unknown>),
      category: "temple",
    });
    expect(updated.slug).toBe("yungang-grottoes");
    expect(updated.category).toBe("temple");
  });
});
