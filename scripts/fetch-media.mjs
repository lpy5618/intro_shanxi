/**
 * fetch-media.mjs — download the local-preview heritage images from Wikimedia
 * Commons and generate an attribution manifest.
 *
 * These are the same freely-licensed files referenced by the dev-server image
 * mock in `frontend/vite.config.ts`. Images are downloaded from the Commons
 * image CDN (via `Special:FilePath`, which tolerates automated access far
 * better than the API). Attribution (author + license) is fetched in a single
 * batched `api.php` call; if that call is throttled, the manifest falls back to
 * linking each file's description page so you can confirm credit manually.
 *
 * Output: `media-downloads/<slug>/NN.jpg` + `media-downloads/ATTRIBUTION.md`.
 * Usage:  node scripts/fetch-media.mjs   (Node 18+)
 */

import { mkdir, writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "media-downloads");
const API = "https://commons.wikimedia.org/w/api.php";
const FILEPATH = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const PAGE = "https://commons.wikimedia.org/wiki/File:";
const USER_AGENT =
  "ShanxiHeritageSite/1.0 (educational heritage site; local preview media fetch)";

/** slug -> ordered Commons file names (first is the directory thumbnail). */
const FILES = {
  "yungang-grottoes": [
    "Yungang Caves.jpg",
    "Datong Yungang Grottoes Buddhist statues.jpg",
    "Yungang2.jpg",
    "Datong 145.jpg",
    "Side wall statues Yungang.jpg",
  ],
  "pingyao-ancient-city": [
    "Pingyao city wall.jpg",
    "76576-Pingyao (49217091003).jpg",
    "Pingyao-oldtown.jpg",
    "Pingyo street.JPG",
  ],
  "mount-wutai": [
    "Mount Wutai.JPG",
    "Xiantong Temple1.JPG",
    "Great White Pagoda1.JPG",
    "Wutai 2009 458.jpg",
  ],
  "jinci-temple": [
    "Jinci Temple 74192-Taiyuan (49222914712).jpg",
    "Goddess Temple Jinsi.JPG",
    "Jin Temple entrance.JPG",
  ],
  "hanging-temple": [
    "Hanging Temple.jpg",
    "Heng Shan Hanging Monastery Close view.jpg",
    "Hanging Monastery 1.jpg",
  ],
  "wooden-pagoda-of-yingxian": [
    "The Fugong Temple Wooden Pagoda.jpg",
    "Pagoda of Fogong Temple at Dust.jpg",
    "Muta 2.jpg",
  ],
  "mianshan": ["Mianshan.jpg"],
  "huayan-temple": [
    "Huayan Temple (Datong) 1.jpg",
    "Huayansi.jpg",
    "Pagoda Huayanmonastery Datong Shanxi.jpg",
  ],
  "qiao-family-compound": ["The Qiao Family Compound 喬家大院 - panoramio.jpg"],
  "yongle-palace": ["Yongle.jpg"],
  "guangsheng-temple": ["Gangsheng Temple.jpg"],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const normTitle = (t) => t.replace(/^File:/i, "").replace(/_/g, " ").trim();
const stripHtml = (v) =>
  (v ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

/** fetch with capped backoff on 429; gives up (returns null) if too throttled. */
async function fetchWithRetry(url, { attempts = 4, baseDelay = 2000, maxWait = 30000 } = {}) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    let res;
    try {
      res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    } catch {
      await sleep(Math.min(baseDelay * 2 ** attempt, maxWait));
      continue;
    }
    if (res.status !== 429) {
      return res;
    }
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait = Math.min(
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : baseDelay * 2 ** attempt,
      maxWait,
    );
    console.log(`   429, waiting ${Math.round(wait / 1000)}s…`);
    await sleep(wait);
  }
  return null;
}

/**
 * Fetch author/license for all files in one (or few) batched API calls.
 * Returns a Map keyed by normalized title. On throttling, returns an empty Map
 * and the manifest falls back to page links.
 */
async function fetchMetadata(allFileNames) {
  const meta = new Map();
  const chunkSize = 40;
  for (let i = 0; i < allFileNames.length; i += chunkSize) {
    const chunk = allFileNames.slice(i, i + chunkSize);
    const titles = chunk.map((n) => `File:${n}`).join("|");
    const url =
      `${API}?action=query&prop=imageinfo&iiprop=extmetadata` +
      `&titles=${encodeURIComponent(titles)}&format=json&origin=*`;
    const res = await fetchWithRetry(url, { attempts: 3 });
    if (!res || !res.ok) {
      console.warn("   metadata fetch throttled — falling back to page links");
      continue;
    }
    const data = await res.json();
    const pages = data?.query?.pages ?? {};
    for (const page of Object.values(pages)) {
      const info = page?.imageinfo?.[0]?.extmetadata ?? {};
      meta.set(normTitle(page.title ?? ""), {
        author: stripHtml(info.Artist?.value) || "Unknown",
        license: stripHtml(info.LicenseShortName?.value) || "See source page",
      });
    }
    await sleep(1500);
  }
  return meta;
}

async function download(fileName, destPath) {
  const url = FILEPATH + encodeURIComponent(fileName);
  const res = await fetchWithRetry(url, { attempts: 5, baseDelay: 3000, maxWait: 30000 });
  if (!res) {
    throw new Error("rate-limited");
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(destPath, buffer);
  return buffer.length;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const all = Object.values(FILES).flat();
  console.log(`Fetching attribution for ${all.length} files…`);
  const meta = await fetchMetadata(all);

  const attribution = [
    "# Media attribution",
    "",
    "Images are from Wikimedia Commons, used here for local preview.",
    "Re-host them in your own storage for production and keep the credit below.",
    "",
  ];

  for (const [slug, files] of Object.entries(FILES)) {
    await mkdir(join(OUT_DIR, slug), { recursive: true });
    attribution.push(`## ${slug}`, "");
    for (let i = 0; i < files.length; i += 1) {
      const fileName = files[i];
      const ext = (fileName.slice(fileName.lastIndexOf(".")) || ".jpg").toLowerCase();
      const localName = `${String(i + 1).padStart(2, "0")}${ext}`;
      const destPath = join(OUT_DIR, slug, localName);
      const info = meta.get(normTitle(fileName));
      const credit = info
        ? `by ${info.author}, ${info.license}`
        : "author/license: see source page";
      const pageUrl = PAGE + encodeURIComponent(fileName.replace(/ /g, "_"));

      try {
        let size = "";
        if (await exists(destPath)) {
          console.log(`SKIP ${slug}/${localName}`);
        } else {
          const bytes = await download(fileName, destPath);
          size = ` (${(bytes / 1024).toFixed(0)} KB)`;
          console.log(`OK   ${slug}/${localName}  <- ${fileName}`);
          await sleep(1200);
        }
        attribution.push(`- \`${slug}/${localName}\` — [${fileName}](${pageUrl}) ${credit}${size}`);
      } catch (err) {
        console.warn(`ERR  ${slug}/${localName}  ${fileName}: ${err.message}`);
        attribution.push(`- \`${slug}/${localName}\` — FAILED: [${fileName}](${pageUrl}) (${err.message})`);
      }
    }
    attribution.push("");
  }

  await writeFile(join(OUT_DIR, "ATTRIBUTION.md"), attribution.join("\n"), "utf8");
  console.log(`\nDone. Files in ${OUT_DIR}, attribution in ATTRIBUTION.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
