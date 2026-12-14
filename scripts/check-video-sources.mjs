import { readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import ts from "typescript";
import { JSDOM } from "jsdom";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = await readFile(resolve(root, "frontend/src/content/heritageVideos.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { heritageVideos } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
const results = [];
for (const [slug, video] of Object.entries(heritageVideos)) {
  const result = { slug, sourceUrl: video.sourceUrl, checkedAt: new Date().toISOString() };
  try {
    const response = await fetch(video.sourceUrl, { signal: AbortSignal.timeout(20000) });
    result.status = response.status;
    const html = await response.text();
    const document = new JSDOM(html).window.document;
    result.title = document.title;
    result.reachable = response.ok && !!document.title;
    if (video.youtubeId) {
      try {
        const oembed = await fetch(`https://www.youtube.com/oembed?${new URLSearchParams({ url: `https://www.youtube.com/watch?v=${video.youtubeId}`, format: "json" })}`, { signal: AbortSignal.timeout(12000) });
        result.embedMetadataStatus = oembed.status;
        if (oembed.ok) {
          const metadata = await oembed.json();
          result.videoTitle = metadata.title;
          result.author = metadata.author_name;
          result.oembedAvailable = !!metadata.html;
        }
      } catch (error) { result.embedMetadataError = error.message; }
    }
  } catch (error) { result.error = error.message; result.reachable = false; }
  results.push(result);
  console.log(JSON.stringify(result));
  await new Promise(resolve => setTimeout(resolve, 250));
}
await mkdir(resolve(root, "artifacts/video-qa"), { recursive: true });
await writeFile(resolve(root, "artifacts/video-qa/sources.json"), JSON.stringify(results, null, 2));
console.log(`${results.filter(result => result.reachable).length}/${results.length} publisher pages reachable. External playback availability is separate from page reachability.`);
