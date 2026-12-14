import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const sites = {
  "yungang-grottoes": ["云冈石窟", '"Yungang"'],
  "pingyao-ancient-city": ["平遥古城", '"Pingyao"'],
  "mount-wutai": ["五台山", '"Mount Wutai"'],
  "jinci-temple": ["晋祠", '"Jinci"'],
  "hanging-temple": ["悬空寺", '"Hanging Temple"'],
  "wooden-pagoda-of-yingxian": ["应县木塔", '"Fogong"'],
  "guanque-tower": ["鹳雀楼", '"Stork Tower"'],
  "mianshan": ["绵山", '"Mianshan"'],
  "huayan-temple": ["华严寺", '"Huayan" "Datong"'],
  "qiao-family-compound": ["乔家大院", "Qiao Family Compound"],
  "yongle-palace": ["永乐宫", "Yongle Palace"],
  "guangsheng-temple": ["广胜寺", "Guangsheng Temple"],
  "xiaoxitian": ["隰县小西天", 'incategory:"Qianfo An"'],
  "jade-emperor-temple": ["府城玉皇庙", 'incategory:"Statues of the Twenty-Eight Mansions in Jade Emperor Temple, Fucheng"'],
  "gaoping-tiefo-temple": ["高平铁佛寺", 'incategory:"Gaoping Iron Buddha Temple"'],
  "foguang-temple": ["佛光寺", 'incategory:"East Great Hall of Foguang Temple"'],
  "nanchan-temple": ["南禅寺", 'incategory:"Nanchan Temple (Wutai)"'],
  "shuanglin-temple": ["双林寺", 'incategory:"Shuanglin Temple (Pingyao)"'],
  "zhenguo-temple": ["镇国寺", 'incategory:"Hall of Ten Thousand Buddhas (Zhenguo Temple)"'],
  "chongfu-temple": ["崇福寺", 'incategory:"Chongfu Temple (Shuozhou)"'],
  "shanhua-temple": ["善化寺", 'incategory:"Shanhua Temple"'],
};
const plain = (value = "") => value.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#\d+;/g, "").replace(/\s+/g, " ").trim();
const subjectNames = {
  "yungang-grottoes": /yungang|云冈/i,
  "pingyao-ancient-city": /ping.?yao|平遥/i,
  "mount-wutai": /wutai|五台/i,
  "jinci-temple": /jinci|jin temple|晋祠/i,
  "hanging-temple": /hanging (temple|monastery)|悬空寺|xuankong/i,
  "wooden-pagoda-of-yingxian": /fogong|fugong|yingxian|应县/i,
  "guanque-tower": /stork tower|guanque|鹳雀/i,
  "mianshan": /mianshan|绵山/i,
  "huayan-temple": /huayan|华严/i,
  "qiao-family-compound": /qiao|乔家|喬家/i,
  "yongle-palace": /yongle|永乐|永樂/i,
  "guangsheng-temple": /guangsheng|gangsheng|广胜|廣勝/i,
};
async function request(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { headers: { "User-Agent": "ShanxiHeritageEducationalWebsite/1.0" }, signal: AbortSignal.timeout(18000) });
      if (response.ok) return response;
      if (response.status !== 429 && response.status < 500) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      if (attempt === 2) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 1800 * (attempt + 1)));
  }
  throw new Error("Request failed after retries");
}
const only = process.argv.slice(2);
const preferred = {
  "xiaoxitian": ["隰县小西天 自下院仰望上院.JPG", "隰县千佛庵 小西天.JPG", "隰县小西天大雄宝殿.JPG", "隰县小西天大雄宝殿吻兽.JPG", "隰县小西天下院无量殿顶部与上院大雄宝殿顶部.JPG", "隰县小西天 上院下院.JPG"],
  "foguang-temple": ["Foguang Temple 2011-07.jpg", "Wutai Foguang Si 2013.08.28 11-37-58.jpg", "Wutai Foguang Si 2013.08.28 11-01-30.jpg", "Wutai Foguang Si 2013.08.28 11-16-30.jpg", "Wutai Foguang Si 2013.08.28 11-01-00.jpg", "木结构的斗拱-流浪的狗狗 - panoramio.jpg"],
  "zhenguo-temple": ["Wanfo Hall Zhengguo Temple Pingyao.jpg", "Pingyao Zhenguo Si 2013.08.26 15-23-25.jpg", "佛和二弟子.jpg", "殿内右天王特写.jpg", "Pingyao Zhenguo Si 2013.08.26 15-50-48.jpg", "Pingyao Zhenguo Si 2013.08.26 15-23-19.jpg"],
  "chongfu-temple": ["崇福寺弥陀殿.jpg", "崇福寺弥陀殿窗雕.jpg", "崇福寺弥陀殿西方三圣.jpg", "崇福寺弥陀殿左侧壁画.jpg", "崇福寺弥陀殿转角铺作.jpg", "崇福寺弥陀殿叉手和蜀柱.jpg"],
  "mianshan": ["Mianshan.jpg", "Mountain Mianshan.jpg", "Mianshan qixian canyon iron walkpath.jpg", "Mianshan - Dragon Head Temple.jpg"],
  "yongle-palace": ["Yongle Palace - Chunyang Hall.JPG", "Yonglegong chongyangdian.JPG", "元 马君祥等 朝元图（永乐宫三清殿壁画）分段2.tif", "元 马君祥等 朝元图（永乐宫三清殿壁画）分段7.tif", "20260504 Yongle Gong 03.jpg", "元 马君祥等 朝元图（永乐宫三清殿壁画）.jpg"],
  "guangsheng-temple": ["广胜寺 03.JPG", "广胜寺 04.JPG", "广胜寺 02.JPG", "Acteurs sous les Yuan.jpg", "广胜寺 01.jpg", "Theatre actors, Yuan Dynasty.jpg"],
};
const manifest = only.length ? JSON.parse(await readFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), "utf8")) : {};
for (const [slug, [name, query]] of Object.entries(sites)) {
  if (only.length && !only.includes(slug)) continue;
  const selection = preferred[slug]
    ? { titles: preferred[slug].map(title => `File:${title}`).join("|") }
    : { generator: "search", gsrsearch: query, gsrnamespace: "6", gsrlimit: "50" };
  const params = new URLSearchParams({ action: "query", ...selection, prop: "imageinfo", iiprop: "url|extmetadata|size", iiurlwidth: "1280", format: "json" });
  const data = await (await request(`https://commons.wikimedia.org/w/api.php?${params}`)).json();
  const pages = Object.values(data.query?.pages ?? {}).sort((a, b) => preferred[slug]
    ? preferred[slug].indexOf(a.title.replace(/^File:/, "")) - preferred[slug].indexOf(b.title.replace(/^File:/, ""))
    : a.index - b.index);
  const selected = [];
  const previousBytes = new Map(await Promise.all((manifest[slug] ?? []).map(async photo =>
    [photo.credit.title, await readFile(resolve(root, "frontend/public", photo.key))],
  )));
  await mkdir(resolve(root, "frontend/public/sites", slug), { recursive: true });
  for (const page of pages) {
    if (selected.length >= 6) break;
    const info = page.imageinfo?.[0];
    if (!info || (!preferred[slug] && !query.includes("incategory:") && !subjectNames[slug].test(page.title)) || !/\.(jpg|jpeg|png|tif|tiff)$/i.test(page.title) || /map|diagram|plan|logo|stamp|portrait|drawing|woodcut|Shenzhen|Mianshan Road|Station|Shi Guangsheng|Yongle Emperor|yin qiao|lin qiao|ying qiao/i.test(page.title) || info.width < 650) continue;
    if (slug === "qiao-family-compound" && !/compound|家大院/i.test(page.title)) continue;
    const metadata = info.extmetadata ?? {};
    const license = plain(metadata.LicenseShortName?.value);
    if (!/CC|Public domain|CC0/i.test(license)) continue;
    const number = String(selected.length + 1).padStart(2, "0");
    const extension = /\.png$/i.test(page.title) ? "png" : "jpg";
    const key = `sites/${slug}/photo-${number}.${extension}`;
    try {
      const title = page.title.replace(/^File:/, "");
      const previous = previousBytes.get(title);
      let bytes;
      if (previous) {
        bytes = previous;
      } else {
        let response;
        try { response = await request(info.thumburl ?? info.url); }
        catch (error) {
          if (info.size > 15000000 || /\.tiff?$/i.test(page.title)) throw error;
          response = await request(info.url);
        }
      if (!response.headers.get("content-type")?.startsWith("image/")) throw new Error("Not an image");
        bytes = Buffer.from(await response.arrayBuffer());
      }
      await writeFile(resolve(root, "frontend/public", key), bytes);
      selected.push({ key, type: "image", ...(selected.length === 0 ? { isThumbnail: true } : {}), alt: { zh: `${name} · ${number}`, en: `${slug.replaceAll("-", " ")} · ${number}` }, credit: { author: plain(metadata.Artist?.value) || "Wikimedia Commons contributor", license, sourceUrl: info.descriptionurl, title: page.title.replace(/^File:/, "") } });
      console.log(`${slug} ${number}: ${page.title} (${Math.round(bytes.length / 1024)} KB)`);
    } catch (error) { console.log(`SKIP ${page.title}: ${error.message}`); }
  }
  if (selected.length) manifest[slug] = selected;
  console.log(`${slug}: ${selected.length} photographs`);
  await new Promise(resolve => setTimeout(resolve, 2000));
}
await writeFile(resolve(root, "shared/src/heritagePhotos.ts"), `// Photographs and verified license metadata from Wikimedia Commons.\nimport type { MediaRef } from "./types.js";\n\nexport const heritagePhotos: Record<string, MediaRef[]> = ${JSON.stringify(manifest, null, 2)};\n`, "utf8");
await writeFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), JSON.stringify(manifest, null, 2), "utf8");
