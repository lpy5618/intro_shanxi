import { createRequire } from "node:module";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(resolve(process.argv[2], "playwright/package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const origin = process.argv[3] ?? "http://127.0.0.1:5174";
const photos = JSON.parse(await readFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), "utf8"));
const out = resolve(root, "artifacts/content-qa");
await mkdir(out, { recursive: true });
const tiles = [];
let row = 0;
for (const [slug, images] of Object.entries(photos)) {
  for (let column = 0; column < images.length; column++) {
    const buffer = await sharp(resolve(root, "frontend/public", images[column].key)).resize(210, 150, { fit: "contain", background: "#ffffff" }).png().toBuffer();
    tiles.push({ input: buffer, left: column * 215, top: row * 180 + 25 });
  }
  tiles.push({ input: Buffer.from(`<svg width="1290" height="24"><text x="5" y="18" font-size="15" fill="black">${slug}</text></svg>`), left: 0, top: row * 180 });
  row++;
}
await sharp({ create: { width: 1290, height: row * 180, channels: 3, background: "#eeeeee" } }).composite(tiles).png().toFile(resolve(out, "photo-sheet.png"));

const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(origin);
    await page.getByTestId("shanxi-primer").waitFor();
    if (await page.getByRole("button", { name: "English", exact: true }).getAttribute("aria-pressed") !== "true") throw new Error("Default English locale");
    await page.locator(".shanxi-primer__terms summary").click();
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(`English primer overflow@${width}`);
    await page.locator(".shanxi-primer__terms summary").click();
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, 0); });
    await page.getByTestId("site-directory-hero-photo-img").evaluate(async image => { await image.decode(); });
    await page.screenshot({ path: resolve(out, `home-en-${width}.png`), fullPage: false });
    await page.goto(`${origin}/zh`);
    await page.locator(".site-directory__hero").waitFor();
    await page.waitForFunction(count => document.querySelectorAll(".site-card__thumbnail img").length === count, Object.keys(photos).length);
    await page.evaluate(() => document.querySelectorAll("img").forEach(image => { image.loading = "eager"; }));
    await page.waitForFunction(() => [...document.images].every(image => image.complete));
    const home = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth, loaded: [...document.images].every(image => image.naturalWidth > 0), searchHeight: document.querySelector(".site-directory__search").getBoundingClientRect().height }));
    if (home.overflow || !home.loaded || home.searchHeight > 60) throw new Error(`Homepage@${width}: ${JSON.stringify(home)}`);
    await page.screenshot({ path: resolve(out, `home-${width}.png`), fullPage: false });
    await page.getByTestId("wukong-filter").click();
    if (await page.getByTestId("site-card").count() !== 11) throw new Error(`Wukong collection count@${width}`);
    await page.getByTestId("site-directory-search").fill("玉皇");
    if (await page.getByTestId("site-card").count() !== 1) throw new Error("Themed search intersection");
    await page.getByTestId("site-directory-search").fill("");
    await page.getByRole("button", { name: "English", exact: true }).click();
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(`English topic overflow@${width}`);
    await page.screenshot({ path: resolve(out, `wukong-${width}.png`), fullPage: false });
    await page.getByRole("button", { name: "中文", exact: true }).click();
    await page.getByRole("button", { name: "全部名胜", exact: true }).click();
    await page.getByTestId("site-directory-search").fill("悟空");
    if (await page.getByTestId("site-card").count() !== 11) throw new Error("Wukong keyword search");
    await page.getByTestId("site-directory-search").fill("");
    for (const slug of Object.keys(photos)) {
      await page.goto(`${origin}/sites/${slug}`);
      await page.locator(".site-story__chapter").last().waitFor();
      await page.evaluate(() => {
        document.querySelectorAll("img").forEach(image => { image.loading = "eager"; });
      });
      await page.waitForFunction(() => [...document.images].every(image => image.complete));
      const state = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        chapters: document.querySelectorAll(".site-story__chapter").length,
        images: [...document.images].map(image => ({ src: image.getAttribute("src"), loaded: image.naturalWidth > 0 && getComputedStyle(image).visibility !== "hidden" })),
        fallbacks: document.querySelectorAll(".media-image__placeholder--fallback").length,
      }));
      if (state.overflow || state.chapters !== 4 || state.fallbacks || state.images.some(image => !image.loaded)) throw new Error(`${slug}@${width}: ${JSON.stringify(state)}`);
      await page.locator(".site-story__contents a").first().click();
      await page.locator(".site-story__figure button").first().click();
      await page.locator(".lightbox").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".lightbox").waitFor({ state: "hidden" });
      if (["yungang-grottoes", "yongle-palace", "xiaoxitian", "jade-emperor-temple", "gaoping-tiefo-temple"].includes(slug) && width !== 320) {
        await page.screenshot({ path: resolve(out, `${slug}-${width}.png`), fullPage: true });
      }
      results.push({ slug, width, ...state });
      if (width === 390) {
        await page.getByRole("button", { name: "English", exact: true }).click();
        await page.waitForFunction(() => !/[\u4e00-\u9fff]/.test(document.querySelector(".site-story__copy h3").textContent));
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
        if (overflow) throw new Error(`${slug}: English mobile overflow`);
        await page.getByRole("button", { name: "中文", exact: true }).click();
      }
    }
    await page.close();
  }
  await writeFile(resolve(out, "results.json"), JSON.stringify(results, null, 2));
  console.log(`Verified ${results.length} page/viewport combinations: all photos loaded, no overflow, four chapters and working lightboxes.`);
} finally { await browser.close(); }
