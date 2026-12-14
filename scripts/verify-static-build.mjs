import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const requireRuntime = createRequire(resolve(process.argv[2], "playwright/package.json"));
const requireFrontend = createRequire(fileURLToPath(new URL("../frontend/package.json", import.meta.url)));
const { chromium } = requireRuntime("playwright");
const { PNG } = requireFrontend("pngjs");
const jsQR = requireFrontend("jsqr");
const origin = process.argv[3] ?? "http://127.0.0.1:4173";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const apiRequests = [];
  page.on("request", request => { if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests.push(request.url()); });
  const response = await page.request.get(`${origin}/content/sites.json`);
  const sites = await response.json();
  if (!response.ok() || sites.length !== 21) throw new Error("Missing static directory");
  for (const site of sites) {
    for (const locale of ["en", "zh"]) {
      await page.goto(`${origin}/${locale}/sites/${site.slug}`, { waitUntil: "domcontentloaded" });
      await page.getByTestId("site-detail-name").waitFor();
      if (await page.getByTestId("site-detail-name").innerText() !== site.name[locale]) throw new Error(`Wrong site: ${site.slug}`);
      await page.getByTestId("site-detail-hero-image-img").evaluate(image => image.decode());
    }
  }
  await page.reload();
  await page.getByTestId("site-detail-name").waitFor();
  await page.goto(`${origin}/en/qr/xiaoxitian`);
  const qr = await page.getByTestId("qr-image").getAttribute("src");
  const png = PNG.sync.read(Buffer.from(qr.split(",")[1], "base64"));
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  if (decoded?.data !== `${origin}/en/sites/xiaoxitian`) throw new Error("Wrong QR URL");
  if (apiRequests.length) throw new Error("Static build still depends on API");
  console.log("42 localized detail pages, local hero images, direct-page reload and QR decoding passed without an API server.");
} finally { await browser.close(); }
