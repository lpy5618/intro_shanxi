import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { heritagePhotos } from "@shanxi/shared";
import { heritageGuides } from "./heritageGuides.js";

describe("published illustrated guides", () => {
  it("provides substantial bilingual stories and real, credited local media for every site", () => {
    expect(Object.keys(heritageGuides)).toHaveLength(21);
    for (const [slug, guide] of Object.entries(heritageGuides)) {
      const chinese = guide.chapters.map((item) => item.body.zh).join("");
      expect(chinese.length, `${slug}: Chinese story`).toBeGreaterThan(650);
      expect(guide.chapters.every((item) => item.body.en && item.title.en)).toBe(true);
      const photos = heritagePhotos[slug];
      expect(photos.length, `${slug}: photographs`).toBeGreaterThanOrEqual(3);
      expect(photos.filter((photo) => photo.isThumbnail)).toHaveLength(1);
      expect(new Set(photos.map((photo) => photo.credit?.sourceUrl)).size).toBe(photos.length);
      for (const photo of photos) {
        const path = resolve(process.cwd(), "frontend/public", photo.key);
        expect(existsSync(path), path).toBe(true);
        expect(photo.credit?.author).toBeTruthy();
        expect(photo.credit?.license).toMatch(/CC|Public domain/);
        expect(photo.credit?.sourceUrl).toMatch(/^https:\/\/commons.wikimedia.org\/wiki\/File:/);
      }
    }
  });
});
