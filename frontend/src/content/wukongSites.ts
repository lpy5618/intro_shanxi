import type { LocalizedText } from "@shanxi/shared";

export const wukongRouteSource = "https://www.jcgov.gov.cn/dtxx/zxts/202408/t20240824_2024696.shtml";
interface WukongReference {
  kind: "location" | "sculpture" | "route" | "comparison";
  text: LocalizedText;
  source: string;
}
const route = (zh: string, en: string): WukongReference => ({ kind: "route", text: { zh, en }, source: wukongRouteSource });
const location = (zh: string, en: string): WukongReference => ({ kind: "location", text: { zh, en }, source: "https://wjw.shanxi.gov.cn/xwzx/szyw/202408/t20240826_9640297.shtml" });

// Route inclusion is not evidence of an exact one-to-one game scene.
export const wukongSites: Record<string, WukongReference> = {
  "xiaoxitian": { kind: "location", text: { zh: "现实取景地之一。小西天的满堂悬塑让人联想到游戏中的佛国空间；现实寺院、游戏地名与剧情并不是同一段历史。", en: "A real-world reference location. Its suspended sculptures evoke the game's sacred spaces, but the temple's history is separate from the fictional places and plot." }, source: "https://www.news.cn/info/20260703/82ef2b15dd194cdca35d33fb3cb5d5de/c.html" },
  "jade-emperor-temple": { kind: "sculpture", text: { zh: "二十八星宿彩塑为角色美术提供现实参照。亢金龙的星宿题材与这里的造像文化有关，游戏角色并非古代塑像的原样复制。", en: "Its Twenty-Eight Mansions supplied sculptural references for character art, including the stellar subject of Kang-Jin Loong. Digital characters are creative adaptations, not exact copies." }, source: "https://www.jcgov.gov.cn/dtxx/jcdt/202409/t20240918_2036095.shtml" },
  "gaoping-tiefo-temple": { kind: "sculpture", text: { zh: "二十四诸天是游戏美术的重要现实参考。可以比较护法的面部、甲胄和衣纹，但不把现实中的宗教造像直接称为游戏里的妖怪。", en: "The Twenty-Four Heavenly Guardians informed the game's visual art. Compare faces, armour and drapery while recognizing their original religious identity." }, source: "https://jcgov.gov.cn/dtxx/jcdt/202408/t20240822_2023887.shtml" },
  "yungang-grottoes": location("石窟造像进入游戏的现实采集视野。真正值得看的，是岩壁、洞窟与雕刻共同形成的北魏艺术，而不只是寻找相似的画面。", "A source of real-world sculptural references. Its Northern Wei art connects cliff, cave and carving beyond any resemblance to a game image."),
  "wooden-pagoda-of-yingxian": location("木塔是游戏现实古建采集受到关注的地点之一。把游戏带来的好奇，转向真实的木构层次、斗拱与塔身比例。", "A historic building associated with the game's real-world references. Look beyond recognition to its timber layers, brackets and proportions."),
  "chongfu-temple": location("崇福寺是游戏古建美术采集受到关注的山西寺院之一。金代殿堂的门窗、屋檐与彩塑，值得脱离游戏画面独立欣赏。", "Among the Shanxi temples associated with the game's architectural references. Its Jin windows, eaves and sculpture deserve attention in their own right."),
  "hanging-temple": { kind: "location", text: { zh: "央视公布了游戏宣传画面与悬空寺的图像对照；下方定位到 2021 年官方演示的悬崖建筑镜头。奇幻空间并不等于现实寺院的完整复刻。", en: "CCTV publishes a game/temple comparison. The selected 2021 demo shot below shows the cliffside architectural reference, not an exact reconstruction of the real temple." }, source: "https://news.cctv.cn/2024/09/01/ARTIj0F6KpNMCfKdhvXSheyy240901.shtml" },
  "foguang-temple": { kind: "location", text: { zh: "已核实的具体参照是东大殿前的莲花纹经幢，可在下方官方开发演示短镜头中辨认。不能将经幢的对应扩大成整座大殿或整个关卡的对应。", en: "The documented object is the lotus-carved scripture pillar outside the East Great Hall, visible in the selected official demo shot below. A matching pillar does not imply a matching hall or whole level." }, source: "https://news.cctv.cn/2024/09/01/ARTIj0F6KpNMCfKdhvXSheyy240901.shtml" },
  "nanchan-temple": { kind: "comparison", text: { zh: "山西文旅对照影片中有明确标注南禅寺的造像与实景段落，下方从该段落开始播放。宣传片收录与成品游戏中的精确关卡对应是两回事。", en: "Shanxi's promotional comparison film includes a passage explicitly naming Nanchan. The player below starts at that passage; promotional inclusion is distinct from identifying an exact released-game level." }, source: "https://www.youtube.com/watch?v=Wha_Lz_cA2E&t=23s" },
  "shuanglin-temple": route("双林寺进入官方悟空主题线路。彩塑与游戏美术可以互相引出话题，但这里不把每一尊像都标注为某个游戏角色。", "An official themed-route stop. Sculpture can open a conversation about game art without assigning every statue a fictional character."),
  "zhenguo-temple": route("镇国寺进入官方悟空主题线路。万佛殿的五代木构与彩塑是核心看点；线路收录不等于某个场景的完整复刻。", "An official themed-route stop. Wanfo Hall's Five Dynasties architecture and sculpture are the focus; route inclusion does not imply an exact game-scene replica."),
  "shanhua-temple": route("善化寺进入官方悟空主题线路的大同段。先认识现实中的辽金殿堂序列，再把游戏作为了解古建筑的入口。", "A Datong stop on the official themed route. Its Liao–Jin sequence of halls is a real architectural story, with the game as a starting point."),
};

export const wukongKindLabels: Record<WukongReference["kind"], LocalizedText> = {
  location: { zh: "现实采集地", en: "Real-world reference" },
  sculpture: { zh: "造像与角色美术", en: "Sculptural inspiration" },
  route: { zh: "官方悟空主题线路", en: "Official themed route" },
  comparison: { zh: "官方宣传对照", en: "Official promotional comparison" },
};
