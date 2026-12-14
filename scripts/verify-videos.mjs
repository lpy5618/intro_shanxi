import { createRequire } from "node:module";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(resolve(process.argv[2], "playwright/package.json"));
const { chromium } = require("playwright");
const source = await readFile(resolve(root, "frontend/src/content/heritageVideos.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { heritageVideos } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const origin = process.argv[3] ?? "http://127.0.0.1:5174";
const out = resolve(root, "artifacts/video-qa");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const externalRequests = [];
    page.on("request", request => { if (/youtube|googlevideo|ytimg/.test(request.url())) externalRequests.push(request.url()); });
    // UI checks use an inert frame; real publisher availability is audited separately.
    await page.route("https://www.youtube-nocookie.com/embed/**", route => route.fulfill({ contentType: "text/html", body: "<!doctype html><html lang='en'><title>External player test</title></html>" }));
    for (const [slug, video] of Object.entries(heritageVideos)) {
      await page.goto(`${origin}/en/sites/${slug}`);
      await page.getByTestId("site-video").waitFor();
      if (await page.getByTestId("site-video-embed").count()) throw new Error(`${slug}: unsolicited frame`);
      if (externalRequests.length) throw new Error(`${slug}: third-party request before consent`);
      await page.locator('.site-detail__video-link[href="#site-video"]').click();
      const poster = page.getByTestId("site-video-poster-img");
      await poster.evaluate(async image => { await image.decode(); });
      const state = await page.getByTestId("site-video").evaluate(element => {
        const rect = element.querySelector(".site-video__frame").getBoundingClientRect();
        const source = element.querySelector('[data-testid="site-video-source"]');
        return { overflow: document.documentElement.scrollWidth > innerWidth, frameWidth: rect.width, frameHeight: rect.height, href: source.href, target: source.target };
      });
      if (state.overflow || Math.abs(state.frameWidth / state.frameHeight - 16 / 9) > 0.02 || state.href !== video.sourceUrl || state.target !== "_blank") throw new Error(`${slug}@${width}: ${JSON.stringify(state)}`);
      if (["yungang-grottoes", "xiaoxitian", "jade-emperor-temple"].includes(slug)) {
        await page.getByTestId("site-video").scrollIntoViewIfNeeded();
        await page.screenshot({ path: resolve(out, `${slug}-${width}.png`) });
      }
      if (video.youtubeId) {
        await page.getByTestId("site-video-play").click();
        await page.getByTestId("site-video-embed").waitFor();
        if (!(await page.getByTestId("site-video-embed").getAttribute("src")).includes(video.youtubeId)) throw new Error("Wrong embedded video");
        await page.getByTestId("site-video-source").waitFor();
        externalRequests.length = 0;
      } else if (await page.getByTestId("site-video-open").getAttribute("href") !== video.sourceUrl) throw new Error("Wrong publisher destination");
      await page.getByRole("button", { name: "中文", exact: true }).click();
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(`${slug}: Chinese layout overflow`);
      results.push({ slug, width, ...state, playbackUI: "passed" });
    }
    await page.close();
  }
  await writeFile(resolve(out, "ui-results.json"), JSON.stringify(results, null, 2));
  console.log(`Verified ${results.length} video sections: responsive frame sizes, source links, bilingual layout, click-to-load embeds and no pre-consent third-party requests.`);
} finally { await browser.close(); }
