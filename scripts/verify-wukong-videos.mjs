import { createRequire } from "node:module";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import ts from "typescript";

const require = createRequire(resolve(process.argv[2], "playwright/package.json"));
const { chromium } = require("playwright");
const source = await readFile("frontend/src/content/wukongGameVideos.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { wukongGameVideos, wukongVideoFindings } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const output = "artifacts/wukong-video-qa";
await mkdir(output, { recursive: true });
const sources = [];
for (const clip of [...new Map(Object.values(wukongGameVideos).map(clip => [clip.youtubeId, clip])).values()]) {
  const response = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(clip.sourceUrl)}&format=json`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Unavailable video: ${clip.sourceUrl}`);
  sources.push({ url: clip.sourceUrl, ...await response.json() });
}
const slugs = [...Object.keys(wukongGameVideos), ...Object.keys(wukongVideoFindings)];
const browser = await chromium.launch({ headless: true });
let checks = 0;
try {
  for (const width of [1440, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    // The inert frame tests UI behavior, not third-party playback availability.
    await page.route("https://www.youtube-nocookie.com/embed/**", route => route.fulfill({ contentType: "text/html", body: "<title>Player UI test</title>" }));
    for (const slug of slugs) {
      for (const locale of ["en", "zh"]) {
        let premature = false;
        const listener = request => { if (/youtube|googlevideo|ytimg/.test(request.url())) premature = true; };
        page.on("request", listener);
        await page.goto(`http://127.0.0.1:5174/${locale}/sites/${slug}`, { waitUntil: "domcontentloaded" });
        if (!wukongGameVideos[slug]) {
          await page.getByTestId("wukong-video-status").waitFor();
          if (await page.getByTestId("wukong-video-play").count()) throw new Error("Overview substituted for missing scene");
          if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error("Finding overflow");
          if (premature) throw new Error("Unsolicited player request");
          page.off("request", listener);
          checks++;
          continue;
        }
        await page.getByTestId("wukong-video-play").waitFor();
        await page.locator('[href="#wukong-video"]').click();
        await page.getByTestId("wukong-video").scrollIntoViewIfNeeded();
        await page.getByTestId("wukong-video-poster-img").evaluate(image => image.decode());
        if (premature) throw new Error("Third-party video loaded before consent");
        page.off("request", listener);
        const state = await page.getByTestId("wukong-video").evaluate(element => {
          const box = element.querySelector(".site-video__frame").getBoundingClientRect();
          const play = element.querySelector(".site-video__play").getBoundingClientRect();
          if (Math.abs(play.x + play.width / 2 - box.x - box.width / 2) > 2) throw new Error("Play button is not centered");
          const ids = [...document.querySelectorAll("[id]")].map(item => item.id);
          return { overflow: document.documentElement.scrollWidth > innerWidth, ratio: box.width / box.height, duplicateIds: ids.length !== new Set(ids).size };
        });
        if (state.overflow || state.duplicateIds || Math.abs(state.ratio - 16 / 9) > 0.02) throw new Error(JSON.stringify({ slug, width, locale, state }));
        if (locale === "en" && ["jade-emperor-temple", "gaoping-tiefo-temple", "xiaoxitian"].includes(slug)) await page.screenshot({ path: `${output}/${slug}-${width}.png` });
        await page.getByTestId("wukong-video-play").click();
        const iframe = page.getByTestId("wukong-video-embed");
        const clip = wukongGameVideos[slug];
        const url = new URL(await iframe.getAttribute("src"));
        if (!url.pathname.endsWith(clip.youtubeId) || Number(url.searchParams.get("start")) !== clip.startSeconds || Number(url.searchParams.get("end")) !== clip.endSeconds) throw new Error("Wrong game excerpt");
        const fallback = await page.getByTestId("wukong-video-source").getAttribute("href");
        if (fallback !== clip.sourceUrl) throw new Error("Missing timestamp in fallback");
        if (await page.getByTestId("site-video-embed").count()) throw new Error("Unrelated player started");
        checks++;
      }
    }
    await page.close();
  }
  await writeFile(`${output}/results.json`, JSON.stringify({ checks, sources }, null, 2));
  console.log(`${checks} responsive bilingual checks passed; ${sources.length} publisher videos confirmed via YouTube oEmbed.`);
} finally { await browser.close(); }
