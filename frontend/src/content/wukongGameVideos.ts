import type { LocalizedText } from "@shanxi/shared";
import type { HeritageVideo } from "./heritageVideos.js";

export interface GameReferenceVideo extends HeritageVideo {
  relationship: LocalizedText;
  evidenceUrl: string;
  footage: "preview" | "promotional";
  startSeconds: number;
  endSeconds: number;
  relatedVideo?: { title: LocalizedText; url: string };
}
const cctv = "https://news.cctv.cn/2024/09/01/ARTIj0F6KpNMCfKdhvXSheyy240901.shtml";
const demo = "rPPwsqfoy0w";
const tourism = "Wha_Lz_cA2E";
function clip(id: string, start: number, end: number, publisher: string, footage: GameReferenceVideo["footage"], title: LocalizedText, introduction: LocalizedText, relationship: LocalizedText, evidenceUrl = cctv): GameReferenceVideo {
  return { title, introduction, relationship, evidenceUrl, footage, publisher,
    youtubeId: id, sourceUrl: `https://www.youtube.com/watch?v=${id}&t=${start}s`,
    startSeconds: start, endSeconds: end, durationSeconds: end - start,
    language: footage === "promotional" ? "en-source" : "gameplay", checkedOn: "2026-10-19" };
}

// Timestamps were checked in published players, not inferred from video titles.
// A promotional comparison does not by itself identify a retail-game level.
export const wukongGameVideos: Record<string, GameReferenceVideo> = {
  "xiaoxitian": clip(demo, 628, 656, "Black Myth / Game Science", "preview",
    { en: "Xiaoxitian: the hall of suspended worlds", zh: "小西天：悬塑佛国的游戏镜头" },
    { en: "Look behind the seated figure: tiny pavilions, clouds and sacred figures rise in dense layers across the wall. This is the specific hall scene associated with Xiaoxitian, not a clip chosen simply because the game's third chapter has a similar name.", zh: "看端坐人物背后的墙面：楼阁、云气与神佛层层堆叠。这是与小西天悬塑有关的具体大厅镜头，并非仅因为游戏第三章也叫小西天，就用整章流程来代替。" },
    { en: "2021 development-demo footage. CCTV publishes a game/temple comparison for this hall. The fictional character and dialogue are not part of the real temple's history. Contains a character and dialogue reveal.", zh: "2021 年开发阶段演示。央视有这一大厅与现实寺院的图像对照；虚构人物与台词并不是寺院历史。含人物与台词剧透。" }),
  "foguang-temple": clip(demo, 22, 28, "Black Myth / Game Science", "preview",
    { en: "Foguang: find the lotus-carved scripture pillar", zh: "佛光寺：辨认莲花纹经幢" },
    { en: "This short shot isolates a stone scripture pillar with a lotus-shaped base. A scripture pillar is a carved monument bearing sacred writing. Compare this detail with the pillar outside Foguang's East Great Hall, not with the entire fictional landscape.", zh: "这一短镜头对准了带莲花形基座的石经幢。经幢是刻写佛教经文等内容的石质纪念物；请比较佛光寺东大殿前的这一细节，而不是把整个虚构环境都认成佛光寺。" },
    { en: "2021 development-demo footage. CCTV identifies this lotus-carved pillar as a Foguang reference. The match concerns a particular object; it does not establish that the whole hall was recreated as a level.", zh: "2021 年开发阶段演示画面。央视明确指认了这一莲花纹经幢的佛光寺原型。对应的是具体构件，不等于整座大殿被复刻成游戏关卡。" }),
  "hanging-temple": clip(demo, 696, 706, "Black Myth / Game Science", "preview",
    { en: "The Hanging Temple: architecture on a cliff", zh: "悬空寺：悬崖上的建筑镜头" },
    { en: "Look up between the rock faces. Timber galleries and tiled halls cling to the cliff, turning a real architectural idea into a larger fantasy space. Compare the projecting platforms and vertical supports with the real temple's photographs.", zh: "从两侧岩壁间向上看，木构廊道与瓦顶殿宇贴崖而建，真实建筑的空间构想被扩展成更宏大的奇幻环境。可以对照实景照片中的挑出平台与竖向支撑。" },
    { en: "A shot in the 2021 official development demo, supported by CCTV's illustrated Hanging Temple comparison. This verifies a promotional-era visual reference, not an exact route through the finished 2024 game.", zh: "镜头出自 2021 年官方开发演示，并有央视悬空寺图像对照为依据。这确认的是宣传阶段的视觉参照，不是 2024 年成品游戏中的精确游览路线。" }),
  "jade-emperor-temple": clip(demo, 78, 98, "Black Myth / Game Science", "preview",
    { en: "Jade Emperor Temple: the star deities on screen", zh: "玉皇庙：游戏镜头里的星宿造像" },
    { en: "The camera moves across a row of sculpted figures, ending on a deity with a small dragon beside the body. Look for the animal companion, swept-up hair and layered robes. These details make the sculptural relationship clearer than a dragon boss fight alone.", zh: "镜头沿一排造像移动，最后停在身旁带有小龙的星宿神像上。注意伴随的动物、上扬的发冠与层叠衣褶；这些细节比单看一场龙形首领战更能说明造像联系。" },
    { en: "2021 development-demo footage. The star-deity sculptures inform game art, but are religious figures in their own setting, not originally game monsters. CCTV also documents the Kang-Jin Loong connection.", zh: "2021 年开发演示画面。星宿彩塑为游戏美术提供参照，但在原有语境中属于宗教造像，并非原本就叫游戏里的妖怪。央视也记录了亢金龙的关联。" }),
  "gaoping-tiefo-temple": clip(demo, 235, 260, "Black Myth / Game Science", "preview",
    { en: "Tiefo: the guardian face worn into battle", zh: "高平铁佛寺：进入战斗造型的护法面容" },
    { en: "Watch the face-like ornament on the monkey opponent's body, rather than looking for a copy of the temple building. The illustrated reference pairs this game figure with Tiefo's Sanzhi guardian. Pause the source's comparison to examine the facial design.", zh: "请看猴形对手身上的面具状装饰，不必在背景里寻找整座铁佛寺。图文依据将这一游戏形象与铁佛寺散脂大将并列，可结合对照资料暂停比较面部造型。" },
    { en: "2021 development-demo combat, not the finished 2024 game. This is a sculptural-design connection, not a playable reconstruction of Tiefo Temple. Contains fantasy combat.", zh: "2021 年开发演示中的战斗片段，并非 2024 年最终发售版本。这是造像设计的联系，不是可游览的铁佛寺完整复刻。含奇幻战斗。" },
    "https://www.sxgp.gov.cn/xwzx_358/gptt_359/202409/t20240903_2029102.shtml"),
  "nanchan-temple": clip(tourism, 23, 32, "New China TV / Shanxi Culture & Tourism", "promotional",
    { en: "Nanchan: a named sculpture comparison", zh: "南禅寺：具名造像对照片段" },
    { en: "This passage names Nanchan Temple and moves from a grey sculptural image to the real timber hall and coloured figures. Compare the seated figure and its tall decorative backing. The clip is a short cultural-tourism comparison, not a walkthrough.", zh: "所选段落明确标出南禅寺，从灰色造像画面切换到现实木构殿堂和彩塑。可比较端坐佛像及其高耸背光。这是一段文旅对照影像，不是游戏流程攻略。" },
    { en: "Verified as a named segment in Shanxi's promotional film, published by New China TV. Promotional editing and effects are present; this is not independent proof of a particular playable level in the released game.", zh: "已核实为山西文旅影片中的具名段落，由 New China TV 发布。片中含宣传剪辑和效果处理；不能据此进一步认定成品游戏中的某个具体可玩关卡。" },
    `https://www.youtube.com/watch?v=${tourism}&t=23s`),
  "zhenguo-temple": clip(tourism, 63, 69, "New China TV / Shanxi Culture & Tourism", "promotional",
    { en: "Zhenguo: a guardian in the comparison film", zh: "镇国寺：对照影片中的护法" },
    { en: "This passage explicitly labels Zhenguo Temple. Focus on the guardian's round eyes, open mouth and armour. The transition and animated eye effects belong to the promotional presentation; they should not be mistaken for an unedited gameplay capture.", zh: "这一段明确标注镇国寺，请注意护法圆睁的双眼、张开的嘴与甲胄。转场和发光眼睛属于宣传影像的呈现方式，不能把它当成未经剪辑的游戏实机录制。" },
    { en: "A verified, site-named promotional comparison. No exact retail-game chapter, enemy name or playable temple reconstruction is asserted. This narrower identification replaces the generic regional overview.", zh: "这是已经核实寺名的宣传对照片段。这里不推定成品游戏的章节、敌人名称或可玩寺院复刻；以具体段落替换笼统的全省总览。" },
    `https://www.youtube.com/watch?v=${tourism}&t=63s`),
  "wooden-pagoda-of-yingxian": clip(tourism, 77, 82, "New China TV / Shanxi Culture & Tourism", "promotional",
    { en: "Yingxian: the pagoda in the promotional comparison", zh: "应县木塔：宣传对照中的塔形" },
    { en: "The film names Yingxian's wooden pagoda beside a stylised digital tower with rings of light. Compare the stacked roofs and vertical silhouette with the real building, while keeping the fantasy visual effects separate from the ancient structure.", zh: "影片在带有环形光效的数字塔形旁标出应县木塔。可比较叠檐与竖向轮廓，同时把奇幻光效和真实古建本身区分开。" },
    { en: "Verified as the pagoda's own named segment in the provincial promotional comparison. It is not presented as unedited retail gameplay or proof that this is the game's Pagoda Realm.", zh: "已核实为省级文旅对照影像中具名的木塔段落。它不是未经剪辑的成品实机，也不能据此断言这就是游戏的浮屠界。" },
    `https://www.youtube.com/watch?v=${tourism}&t=77s`),
};

export const wukongFootageLabels: Record<GameReferenceVideo["footage"], LocalizedText> = {
  preview: { en: "Official 2021 development footage", zh: "2021 官方开发演示" },
  promotional: { en: "Site-named promotional comparison", zh: "具名宣传对照片段" },
};

wukongGameVideos["jade-emperor-temple"].relatedVideo = {
  title: { en: "Released game: the Kang-Jin Loong encounter (combat spoilers)", zh: "成品游戏：亢金龙战斗（含剧透）" },
  url: "https://www.youtube.com/watch?v=t05rY-_ES4Y",
};

export const wukongVideoFindings: Record<string, { text: LocalizedText; source: string }> = {
  "chongfu-temple": { text: { en: "CCTV's comparison identifies Chongfu in concept artwork. Concept art is not a verified gameplay shot: no matching video timestamp has been confirmed here. The real-site film remains below.", zh: "央视图文对照指向的是崇福寺与游戏原画的关系。原画不等于已核实的实机镜头；目前未确认对应视频时间点，下方保留实景影片。" }, source: cctv },
  "yungang-grottoes": { text: { en: "Shanxi's published account names Yungang as a reference location. It does not identify the exact cave and matching game-video passage. No unrelated cave footage or regional montage is used as a substitute.", zh: "山西公开报道列出了云冈这一参照地点，但没有给出具体洞窟与游戏视频段落的对应。这里不拿其他洞窟画面或全省总览冒充专属片段。" }, source: "https://wjw.shanxi.gov.cn/xwzx/szyw/202408/t20240826_9640297.shtml" },
  "shuanglin-temple": { text: { en: "The official themed route includes Shuanglin, but the route does not establish a particular statue-to-character or hall-to-scene video match. A site-specific game passage is still unverified; the real sculpture film remains below.", zh: "官方主题线路收录了双林寺，但线路资料本身没有证明某尊像与角色、某座殿与游戏视频镜头的一一对应。专属游戏段落仍未确认，下方保留真实彩塑影片。" }, source: "https://www.jcgov.gov.cn/dtxx/zxts/202408/t20240824_2024696.shtml" },
  "shanhua-temple": { text: { en: "Datong's government lists Shanhua among the game's reference sites. That account does not supply a specific video passage. The association is documented, but an exact scene or character match is not claimed here.", zh: "大同政府报道明确将善化寺列为游戏取景地，但没有提供具体视频段落。地点关联有依据，这里暂不推定精确的场景或角色对应。" }, source: "https://www.dt.gov.cn/dtszf/bmdt/202409/7ea3513c7c1c4ddb9d699939641fac9f.shtml" },
};
