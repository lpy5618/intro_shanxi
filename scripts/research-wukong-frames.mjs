import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
const require = createRequire("C:/Users/lpy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/package.json");
const { chromium } = require("playwright");
const browser = await chromium.launch();
const id = process.argv[2];
const times = (process.argv[3] ?? "5,15,25,35,45,55,65,75,85,95").split(",").map(Number);
const folder = `artifacts/wukong-research/${id}`;
await mkdir(folder, { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } });
  await page.goto("http://127.0.0.1:5174/en/sites/jade-emperor-temple");
  await page.getByTestId("wukong-video-play").click();
  await page.getByTestId("wukong-video-embed").evaluate((frame, videoId) => { frame.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&rel=0`; }, id);
  const player = page.frameLocator('[data-testid="wukong-video-embed"]');
  const video = player.locator("video");
  await video.waitFor({ timeout: 30000 });
  await video.evaluate(v => new Promise((resolve, reject) => { if(v.readyState >= 2) resolve(); else { v.addEventListener("loadeddata", resolve, {once:true}); setTimeout(() => reject(new Error("Video did not load")), 25000); } }));
  console.log(JSON.stringify(await video.evaluate(v => ({ duration: v.duration, title: document.title }))));
  for (const time of times) {
    await video.evaluate((v, t) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Seek timed out")), 20000);
      v.addEventListener("seeked", () => { clearTimeout(timer); resolve(); }, { once: true });
      v.pause();
      v.currentTime = Math.min(t, v.duration - 1);
    }), time);
    await page.waitForTimeout(500);
    await page.getByTestId("wukong-video-embed").screenshot({ path: `${folder}/${time}.png` });
  }
  const watch = await browser.newPage();
  await watch.goto(`https://www.youtube.com/watch?v=${id}`);
  await watch.waitForTimeout(1500);
  const text = await watch.locator("body").innerText();
  await writeFile(`${folder}/page.txt`, text);
  console.log(text.slice(0,10000));
} finally { await browser.close(); }
