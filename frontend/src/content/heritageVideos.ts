import type { LocalizedText } from "@shanxi/shared";

export interface HeritageVideo {
  title: LocalizedText;
  introduction: LocalizedText;
  publisher: string;
  sourceUrl: string;
  language: "en" | "zh" | "en-source" | "gameplay";
  durationSeconds?: number;
  youtubeId?: string;
  startSeconds?: number;
  endSeconds?: number;
  checkedOn: string;
}

const video = (publisher: string, sourceUrl: string, language: HeritageVideo["language"], zh: string, en: string, zhIntro: string, enIntro: string, durationSeconds?: number, youtubeId?: string): HeritageVideo => ({
  publisher, sourceUrl, language, title: { zh, en }, introduction: { zh: zhIntro, en: enIntro },
  ...(durationSeconds ? { durationSeconds } : {}), ...(youtubeId ? { youtubeId } : {}), checkedOn: "2026-10-19",
});

// Publisher pages are the canonical sources. An English page is not proof of English audio.
export const heritageVideos: Record<string, HeritageVideo> = {
  "yungang-grottoes": video("UNESCO / NHK", "https://whc.unesco.org/en/documents/125676", "en",
    "云冈石窟：世界遗产影像", "Yungang: a cliff transformed into sacred art",
    "联合国教科文组织与 NHK 的英文遗产短片。结合远景与造像，认识这处山崖上的佛教艺术，而不必先记住洞窟编号。",
    "An English heritage film from UNESCO and NHK. The cliff and its carved figures provide a visual introduction to a Buddhist sanctuary made from the mountain itself.", undefined, "IeAG_1Z8Czk"),
  "pingyao-ancient-city": video("CGTN", "https://news.cgtn.com/news/2019-08-07/Ancient-Charm-of-China-Pingyao-IXrvKlS5NK/index.html", "en-source",
    "平遥：古城的街巷与生活", "Pingyao: inside a walled merchant town",
    "以古城全貌、街道与建筑为入口的短片。城墙里的平遥是一座延续生活的城镇，不只是一组古代建筑。",
    "A brief visual introduction to the walled town. Streets, roofs and courtyards help explain why Pingyao matters as an urban place, not only as a collection of monuments.", 55),
  "mount-wutai": video("UNESCO / NHK", "https://whc.unesco.org/en/documents/122214", "en",
    "五台山：山地中的信仰景观", "Mount Wutai: a sacred mountain landscape",
    "官方英文遗产影像，把山峰与寺院放在一起介绍。五台山不是一座孤立的寺庙，而是一片由山地、建筑与宗教活动共同构成的文化景观。",
    "This English heritage film connects mountain scenery and monasteries. Wutai is a cultural landscape shaped by religious journeys and buildings, rather than a single temple at a summit.", undefined, "KiCF90kIFvI"),
  "jinci-temple": video("CGTN", "https://news.cgtn.com/news/2024-02-13/Jinci-Temple-has-China-s-oldest-loong-wood-carvings-1ra2RYsS4pi/p.html", "en-source",
    "晋祠：木柱上的龙", "Jinci: dragons around the wooden columns",
    "从殿前盘龙柱切入，观察雕刻怎样与建筑结合。片名中的 loong 指中国龙；这里的龙不是独立摆放的雕像，而是围绕柱子的木雕。",
    "A close look at dragons carved around the hall's columns. The publisher uses the word 'loong' for a Chinese dragon. Here sculpture and a working architectural element become one object.", 93),
  "hanging-temple": video("CGTN", "https://news.cgtn.com/news/2025-05-24/Hanging-Temple-of-Datong-More-than-a-gravity-defying-marvel-1DDvT2erTcQ/p.html", "en-source",
    "悬空寺：不只是悬崖奇观", "The Hanging Temple: architecture against a cliff",
    "三分钟认识悬空寺的建筑与文化背景。重点是殿堂、栈道与山崖的关系，以及不同传统在同一处场所的相遇。",
    "A three-minute introduction to the cliffside setting and its cultural background. Small halls and narrow walkways connect architecture with rock, while different religious traditions share the site.", 183),
  "wooden-pagoda-of-yingxian": video("CGTN", "https://news.cgtn.com/news/2024-06-08/Preserving-our-past-How-technology-safeguards-cultural-heritage-1uglSCE3xte/index.html", "en-source",
    "应县木塔：用科技守护木构", "Yingxian's wooden pagoda: preserving a timber landmark",
    "短片以应县木塔为对象介绍数字技术与遗产保护。古建并非从建成后就静止不变，监测、研究与修护也是它今天的故事。",
    "A short feature on digital technology and the preservation of Yingxian's wooden tower. Monitoring and conservation are part of a historic building's present-day life, not a separate story.", 114),
  "guanque-tower": video("CGTN", "https://news.cgtn.com/news/2024-10-31/Mystical-advection-fog-envelops-N-China-s-Guanque-Tower-1y9j0OnCZ3i/p.html", "en-source",
    "鹳雀楼：雾中的河岸楼阁", "Guanque Tower in a changing river landscape",
    "一段雾景短片，补充静态照片难以呈现的天气与空间感。画面中的楼阁是现代重建，历史意义仍与旧址、黄河和诗歌记忆有关。",
    "A short landscape film showing the tower in moving mist. The building shown is a modern reconstruction; its cultural significance connects with the historic lookout, the Yellow River and literary memory.", 46),
  "mianshan": video("CCTV", "https://tv.cctv.com/2026/04/05/VIDEPFvJMzHr183SkqPw5jhY260405.shtml", "zh",
    "绵山：春色与清明记忆", "Mianshan: spring scenery and remembrance",
    "春日绵山与清明文化的短片。清明是与祭祖、追思有关的春季节日；即使不懂中文，也可以结合这里的英文导读欣赏山景与场所。",
    "Spring scenery alongside the Qingming tradition of remembering earlier generations. Qingming is a spring observance associated with honouring ancestors. This English introduction supplies context for the Chinese-language report.", 278),
  "huayan-temple": video("CCTV", "https://tv.cctv.com/2011/01/18/VIDEPQ3Y5kZeAbIYrZJO0JWQ110112.shtml", "zh",
    "华严寺：上下寺的建筑与艺术", "Huayan: halls and sacred art in Datong",
    "《国宝档案》对大同上下华严寺的介绍。建议把寺院整体与殿堂细部一起理解，分清辽金遗存与后世修缮形成的层次。",
    "A CCTV heritage feature about Datong's upper and lower Huayan temple areas. The architectural setting helps place the artworks in context. Medieval remains and later repairs belong to different stages of the site's life.", 569),
  "qiao-family-compound": video("CCTV", "https://tv.cctv.com/2013/11/04/VIDE1383562635026677.shtml", "zh",
    "乔家大院：庭院里的商人生活", "The Qiao compound: a merchant family's home",
    "《文化大百科》介绍祁县乔家大院的建筑。这里选的是现实大院的文化短片，而非同名电视剧；高墙、院落与通道展示了传统住宅的组织方式。",
    "A cultural introduction to the actual residence in Qi County, not the television drama with the same name. Enclosed courtyards, walls and passages reveal how a prosperous merchant household organized its space."),
  "yongle-palace": video("CCTV", "https://tv.cctv.com/2025/07/08/VIDEbV3QYSooC5TFgEsauw9E250708.shtml", "zh",
    "永乐宫：近看三清殿壁画", "Yongle Palace: a closer look at the wall paintings",
    "《古建里的山西》的壁画片段。人物、衣纹与线条是观看重点；“宫”在这里指道教宫观，不是皇帝居住的宫殿。",
    "A close-up feature on the paintings in Sanqing Hall. Figures, robes and flowing outlines bring the walls to life. Despite the English name 'Palace', this is a Daoist religious complex, not an emperor's residence.", 147),
  "guangsheng-temple": video("China News Service", "https://www.youtube.com/watch?v=qElSprBbzq8", "zh",
    "广胜寺：探访飞虹塔", "Guangsheng: the colours of Flying Rainbow Pagoda",
    "中国新闻社对飞虹塔的实地影像。琉璃是烧制在陶质构件表面的玻璃状釉层，颜色与光泽使这座佛塔的外观格外鲜明。",
    "On-location footage of Flying Rainbow Pagoda from China News Service. Its vivid surface comes from glazed ceramic ornament: a glass-like coating fired onto ceramic pieces, rather than coloured timber.", undefined, "qElSprBbzq8"),
  "xiaoxitian": video("CGTN", "https://news.cgtn.com/news/2026-09-24/Chinese-for-a-Day-The-Temple-of-a-Thousand-Buddhas-Crossing-Paths-1QCvyIolyP6/p.html", "en-source",
    "小西天：走进千佛庵", "Xiaoxitian: the Temple of a Thousand Buddhas",
    "《Crossing Paths》探访小西天，由中外来访者一起认识殿内造像。短片为满堂悬塑提供动态视角，与本页寺院外观照片互相补充。",
    "Two visitors explore Xiaoxitian in CGTN's Crossing Paths series. The feature offers a moving view of the intricate sacred figures inside, complementing this page's exterior photographs.", 149),
  "jade-emperor-temple": video("CCTV", "https://tv.cctv.com/2024/10/05/VIDE0K1N805fcFkmTlvKIVx8241005.shtml", "zh",
    "府城玉皇庙：现实中的星宿造像", "Fucheng's Jade Emperor Temple: a real place behind the game",
    "关于晋城玉皇庙的实地短片。这里的玉皇是宗教中的天界统治者，二十八星宿则把传统星空分区化作具体形象，并非现实帝王的宫殿。",
    "An on-location report from Jincheng's Jade Emperor Temple. The Jade Emperor is a celestial ruler, not a historical resident. The star sculptures give bodies and faces to traditional divisions of the sky.", 76),
  "gaoping-tiefo-temple": video("CCTV", "https://tv.cctv.com/2024/11/12/VIDE7b9vDuROa4k11A7q6D1a241112.shtml", "zh",
    "高平铁佛寺：从村中古寺走向公众", "Tiefo Temple: village heritage in the spotlight",
    "关于高平铁佛寺的报道，把彩塑与真实的村落场所联系起来。护法强烈的面容表达力量与守护，不应简单被理解成游戏里的妖怪。",
    "A report from Tiefo Temple in Gaoping, placing the sculptures in their real village setting. Fierce expressions belong to protective religious figures; they should not simply be read as game monsters.", 222),
  "foguang-temple": video("CGTN", "https://www.youtube.com/watch?v=qU1sTuCX9iA", "en-source",
    "佛光寺：发现唐代木构", "Foguang Temple: discovering a Tang timber hall",
    "CGTN 的唐代建筑专题短片，介绍佛光寺及其调查故事。东大殿建于857年；现代研究让它被系统认识，而不是让建筑从那一刻才存在。",
    "A CGTN film about Foguang and the architectural research that brought it wider attention. Its East Great Hall dates to 857; the twentieth-century survey documented an existing building, not its beginning.", undefined, "qU1sTuCX9iA"),
  "nanchan-temple": video("CCTV", "https://tv.cctv.com/2010/10/12/VIDE1355592434259759.shtml", "zh",
    "南禅寺：古建背后的故事", "Nanchan Temple: a story behind the surviving hall",
    "纪录片《梁思成 林徽因》的南禅寺幕后短片。地点是山西五台的南禅寺，不是日本京都或江苏无锡的同名寺院。",
    "A short Nanchan companion feature from CCTV's documentary about architects Liang Sicheng and Lin Huiyin. This is the Shanxi temple, distinct from temples with the same name in Kyoto or Wuxi.", 206),
  "shuanglin-temple": video("CCTV", "https://tv.cctv.com/2023/12/24/VIDEPwZHoNnBqoKdmCMqTN9G231224.shtml", "zh",
    "双林寺：彩塑的不同手法", "Shuanglin: many ways of modelling sacred figures",
    "《地理·中国》介绍双林寺彩塑工艺。重点是人物轮廓、姿态与成组关系，而不只是逐一辨认宗教人物的名字。",
    "A short feature on Shuanglin's sculptural techniques. Silhouettes, poses and groups offer a way into the artworks without first learning the names of every religious figure.", 163),
  "zhenguo-temple": video("CCTV", "https://tv.cctv.com/2019/12/27/VIDE79Cp0bA86pJIuqYQq2xk191227.shtml", "zh",
    "镇国寺：平遥城外的早期木构", "Zhenguo: an early timber hall beyond Pingyao",
    "《大美中国》的平遥镇国寺短片。万佛殿建于963年，属于五代时期；这里不是江苏高邮的同名寺院。",
    "A short CCTV feature on Zhenguo near Pingyao. Wanfo Hall dates to 963, in the Five Dynasties period, not the Tang. It is a different site from the temple of the same name in Gaoyou.", 151),
  "chongfu-temple": video("CCTV", "https://tv.cctv.com/2017/12/18/VIDE1wxMDRbYuciG9mSw8cc9171218.shtml", "zh",
    "崇福寺：殿堂里的金代艺术", "Chongfu: the crafts of a medieval hall",
    "《文明密码》的崇福寺专题，比多数短片更长。可以把窗棂、彩塑、壁画与木构看作同一空间里的不同工艺，而不是互不相关的展品。",
    "A longer CCTV heritage feature from Chongfu in Shuozhou. Windows, sculpture, painting and timber belong to a shared interior, showing how different crafts cooperate within a medieval religious building.", 880),
  "shanhua-temple": video("CCTV", "https://tv.cctv.com/2026/01/04/VIDEelmSMgbfWCJL46uGMwYP260104.shtml", "zh",
    "善化寺：辽金殿堂的空间序列", "Shanhua: a sequence of medieval halls",
    "《地理·中国》的善化寺建筑布局片段。从山门走向大殿，庭院与屋顶之间的距离也是古寺艺术的一部分。",
    "A short feature on Shanhua's architectural layout. The spaces between halls matter as much as the roofs themselves: courtyards organize a gradual journey from the entrance to the principal hall.", 149),
};

export function formatVideoDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
