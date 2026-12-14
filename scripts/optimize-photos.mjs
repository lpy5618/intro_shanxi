import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(resolve(process.argv[2], "sharp/package.json"));
const sharp = require("sharp");
const manifest = JSON.parse(await readFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), "utf8"));
let saved = 0;
let count = 0;
for (const photo of Object.values(manifest).flat()) {
  if (!photo.key.startsWith("sites/") || !photo.key.endsWith(".jpg")) continue;
  const path = resolve(root, "frontend/public", photo.key);
  const original = await readFile(path);
  if (original.length < 800000) continue;
  const output = await sharp(original).rotate().resize({ width: 1440, height: 1440, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  if (output.length >= original.length) continue;
  await writeFile(path, output);
  saved += original.length - output.length;
  count++;
}
console.log(`Optimized ${count} images; saved ${(saved / 1048576).toFixed(1)} MB. Attribution and original source links preserved.`);
