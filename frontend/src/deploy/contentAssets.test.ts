import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createContentAssets } from "../../contentAssets.js";
import { heritageSiteSeed } from "../../../backend/src/seed/heritageSites.js";

describe("published static content", () => {
  it("exports a directory and complete records with local photographs", () => {
    const assets = createContentAssets();
    const directory = JSON.parse(assets.get("content/sites.json")!);
    expect(directory).toHaveLength(21);
    expect(assets.size).toBe(22);
    for (const item of directory) {
      const site = JSON.parse(assets.get(`content/sites/${item.slug}.json`)!);
      expect(site._id).toBe(item.slug);
      expect(site.published).toBe(true);
      expect(site.name.en).toBeTruthy();
      expect(item).not.toHaveProperty("history");
      for (const photo of site.media.filter((media: { type: string }) => media.type === "image")) {
        expect(existsSync(resolve("frontend/public", photo.key)), photo.key).toBe(true);
      }
    }
  });
  it("never exports unpublished records", () => {
    const assets = createContentAssets([{ ...heritageSiteSeed[0], published: false }]);
    expect(assets.size).toBe(1);
    expect(JSON.parse(assets.get("content/sites.json")!)).toEqual([]);
  });
});
