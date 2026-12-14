import { heritageSiteSeed, type HeritageSiteSeed } from "../backend/src/seed/heritageSites.js";
import { toDirectoryItems } from "../backend/src/projection.js";

export function createContentAssets(seed: readonly HeritageSiteSeed[] = heritageSiteSeed): Map<string, string> {
  const published = seed.filter(site => site.published).map(site => ({ ...site, _id: site.slug }));
  const assets = new Map<string, string>([["content/sites.json", JSON.stringify(toDirectoryItems(published))]]);
  for (const site of published) assets.set(`content/sites/${site.slug}.json`, JSON.stringify(site));
  return assets;
}
