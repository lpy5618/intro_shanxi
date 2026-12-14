import { createRequire } from "node:module";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import ts from "typescript";
const require = createRequire(resolve(process.argv[2], "playwright/package.json"));
const { chromium } = require("playwright");
const source = await readFile("frontend/src/content/wukongGameVideos.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { wukongGameVideos } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const output = "artifacts/wukong-video-qa/playback";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const results = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  for (const [slug, clip] of Object.entries(wukongGameVideos)) {
    try {
      await page.goto(`http://127.0.0.1:5174/en/sites/${slug}`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("wukong-video-play").click();
      const video = page.frameLocator('[data-testid="wukong-video-embed"]').locator("video");
      await video.waitFor({ timeout: 25000 });
      let state;
      for (let attempt = 0; attempt < 16; attempt++) {
        state = await video.evaluate(v => ({ time: v.currentTime, paused: v.paused, readyState: v.readyState, width: v.videoWidth }));
        if (state.readyState >= 2 && !state.paused && state.time >= clip.startSeconds && state.time < clip.endSeconds) break;
        await page.waitForTimeout(1000);
      }
      if (!state || state.paused || state.readyState < 2 || state.time < clip.startSeconds || state.time >= clip.endSeconds) throw new Error(`Unconfirmed playback: ${JSON.stringify(state)}`);
      await page.getByTestId("wukong-video-embed").screenshot({ path: `${output}/${slug}.png` });
      results.push({ slug, start: clip.startSeconds, end: clip.endSeconds, ...state, passed: true });
      console.log(JSON.stringify(results.at(-1)));
    } catch (error) {
      results.push({ slug, passed: false, error: error.message });
      console.log(JSON.stringify(results.at(-1)));
    }
  }
  await writeFile(`${output}/results.json`, JSON.stringify(results, null, 2));
  if (results.some(result => !result.passed)) process.exitCode = 1;
} finally { await browser.close(); }
