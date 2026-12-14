/**
 * Launch content seed for the Content_Database (Req 7.1, 7.4).
 *
 * Curated, PUBLISHED content for the famous historical and scenic heritage
 * sites (名胜古迹) of Shanxi Province. Each entry carries every field the
 * Content_Database is required to store per Heritage_Site (Req 7.1):
 * a localized `name`, a stable `slug`, a localized `summary`, `description`,
 * and `history`, `location` coordinates, a `category`, and `media` references
 * into the Media_Store. Chinese (`zh`) is always present and English (`en`) is
 * provided for every localized field (design Data Models, Req 9.1).
 *
 * The seed is exported as {@link heritageSiteSeed}, typed
 * `Omit<HeritageSite, "_id">[]`: the Mongo internal `_id` is assigned by the
 * database on insert and is never authored here (design: "Slug as the public
 * identifier (not the Mongo `_id`)"). The loader ({@link ./seed.ts}) upserts
 * these records by their unique `slug`.
 *
 * Every record sets `published: true` so the launch directory is populated
 * (Req 7.2, 7.4), and carries ISO 8601 `createdAt` / `updatedAt` timestamps.
 * Each record includes at least one `image` media reference, exactly one of
 * which is flagged `isThumbnail` for the directory card (Req 1.2).
 *
 * All `slug` values are valid per `isValidSlug` and unique across the seed;
 * the loader and the task 11.2 smoke check assert these invariants.
 */
import type { HeritageSite } from "@shanxi/shared";
import { heritagePhotos } from "../../../shared/src/heritagePhotos.js";
import { additionalSites } from "./additionalSites.js";
import { internationalIntroductions } from "../../../shared/src/internationalIntroductions.js";

/**
 * A single authored seed record: a Heritage_Site without its Mongo `_id`,
 * which is assigned by the database on insert.
 */
export type HeritageSiteSeed = Omit<HeritageSite, "_id">;

/** Shared authoring timestamp for the launch content set (ISO 8601). */
const SEEDED_AT = "2024-01-01T00:00:00.000Z";

/**
 * The launch content set: curated, published content for the twelve
 * flagship Shanxi heritage sites (at least ten required by Req 7.4).
 */
export const heritageSiteSeed: HeritageSiteSeed[] = [
  {
    slug: "yungang-grottoes",
    name: { zh: "云冈石窟", en: "Yungang Grottoes" },
    summary: {
      zh: "大同西郊的北魏皇家石窟群，以五万余尊佛像闻名。",
      en: "Northern Wei imperial cave-temples west of Datong, famed for over 50,000 carved statues.",
    },
    description: {
      zh: "云冈石窟依武周山南麓开凿，东西绵延约一公里，现存主要洞窟四十五个、造像五万一千余尊。石窟融合了印度、中亚与中原的艺术风格，是中国规模最大的古代石窟群之一。",
      en: "Carved into the southern cliff of Wuzhou Mountain, the Yungang Grottoes stretch about one kilometre and preserve 45 major caves with more than 51,000 statues. Their art fuses Indian, Central Asian, and Central Plains traditions, forming one of China's largest ancient cave-temple complexes.",
    },
    history: {
      zh: "石窟始凿于北魏文成帝和平年间（公元460年前后），由高僧昙曜主持开凿五窟，历经数十年营建，是北魏定都平城时期的皇家工程。1961年列为全国重点文物保护单位，2001年列入世界文化遗产。",
      en: "Work began around 460 CE under Emperor Wencheng of Northern Wei, when the monk Tanyao oversaw the first five caves. Carved over several decades while the dynasty's capital was at Pingcheng, the site was listed as a national key cultural relic in 1961 and inscribed as a UNESCO World Heritage Site in 2001.",
    },
    location: { lat: 40.11, lng: 113.136, placeName: { zh: "大同市", en: "Datong" } },
    category: "grotto",
    media: [
      { key: "sites/yungang-grottoes/hero.jpg", type: "image", isThumbnail: true, alt: { zh: "云冈石窟大佛", en: "Great Buddha of the Yungang Grottoes" } },
      { key: "sites/yungang-grottoes/cave-20.jpg", type: "image", alt: { zh: "第二十窟露天大佛", en: "Open-air Buddha of Cave 20" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "pingyao-ancient-city",
    name: { zh: "平遥古城", en: "Pingyao Ancient City" },
    summary: {
      zh: "保存完好的明清县城，中国票号金融业的发源地。",
      en: "A remarkably preserved Ming-Qing county town, cradle of China's early banking houses.",
    },
    description: {
      zh: "平遥古城完整保留了明清时期的城墙、街巷、店铺与民居格局，是汉民族地区现存最完整的古代县城之一。城内的日昇昌票号被视为中国现代银行业的雏形。",
      en: "Pingyao preserves the intact street grid, walls, shops, and courtyard houses of a Ming-Qing county town, one of the best-preserved ancient towns in the Han heartland. Its Rishengchang exchange house is regarded as a forerunner of modern Chinese banking.",
    },
    history: {
      zh: "古城始建于西周宣王时期，明洪武三年（1370年）扩建为砖石城墙。清代成为晋商票号中心，商贸繁盛。1997年作为世界文化遗产列入《世界遗产名录》。",
      en: "First founded in the Western Zhou and rebuilt with brick-and-stone walls in 1370 during the Ming, Pingyao flourished in the Qing as the hub of Shanxi merchants' exchange houses. It was inscribed on the UNESCO World Heritage List in 1997.",
    },
    location: { lat: 37.2019, lng: 112.175, placeName: { zh: "晋中市平遥县", en: "Pingyao, Jinzhong" } },
    category: "ancient-town",
    media: [
      { key: "sites/pingyao-ancient-city/wall.jpg", type: "image", isThumbnail: true, alt: { zh: "平遥古城墙", en: "The walls of Pingyao" } },
      { key: "sites/pingyao-ancient-city/street.jpg", type: "image", alt: { zh: "明清古街", en: "Ming-Qing main street" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "mount-wutai",
    name: { zh: "五台山", en: "Mount Wutai" },
    summary: {
      zh: "中国四大佛教名山之首，文殊菩萨道场。",
      en: "Foremost of China's four sacred Buddhist mountains, seat of the bodhisattva Manjushri.",
    },
    description: {
      zh: "五台山由五座台顶环抱而成，寺庙林立，是汉传与藏传佛教并存的圣地。山中保存有唐代以来各时期的木构建筑与佛教造像，是研究中国建筑与宗教史的宝库。",
      en: "Ringed by five flat-topped peaks, Mount Wutai is dotted with monasteries where Han and Tibetan Buddhism coexist. It shelters timber halls and Buddhist sculpture spanning every era since the Tang, a treasury for the study of Chinese architecture and religion.",
    },
    history: {
      zh: "五台山自东汉起即为佛教圣地，历代帝王多次敕建寺院，鼎盛时寺庙逾三百座。2009年作为文化景观列入世界遗产名录。",
      en: "Revered as a Buddhist holy site since the Eastern Han, Mount Wutai received repeated imperial patronage, once numbering more than three hundred temples. It was inscribed as a UNESCO World Heritage cultural landscape in 2009.",
    },
    location: { lat: 39.0086, lng: 113.5936, placeName: { zh: "忻州市五台县", en: "Wutai County, Xinzhou" } },
    category: "sacred-mountain",
    media: [
      { key: "sites/mount-wutai/temples.jpg", type: "image", isThumbnail: true, alt: { zh: "五台山寺庙群", en: "Monasteries of Mount Wutai" } },
      { key: "sites/mount-wutai/white-pagoda.jpg", type: "image", alt: { zh: "塔院寺大白塔", en: "Great White Pagoda of Tayuan Temple" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "jinci-temple",
    name: { zh: "晋祠", en: "Jinci Temple" },
    summary: {
      zh: "太原西南的祠庙园林，以宋代圣母殿与侍女彩塑著称。",
      en: "An ancestral temple and garden southwest of Taiyuan, famed for its Song-dynasty Hall of the Holy Mother and painted attendant figures.",
    },
    description: {
      zh: "晋祠是为纪念晋国开国诸侯唐叔虞及其母邑姜而建的祠庙，融合古建、雕塑、碑刻与园林于一体。圣母殿的宋代彩塑侍女形神兼备，被誉为古代泥塑艺术的杰作。",
      en: "Jinci was built to honour Tang Shuyu, founding lord of the state of Jin, and his mother. It weaves together ancient architecture, sculpture, steles, and gardens. The Song-dynasty painted attendant figures in the Hall of the Holy Mother are celebrated masterpieces of clay sculpture.",
    },
    history: {
      zh: "晋祠始建年代可追溯至北魏之前，圣母殿建于北宋天圣年间（1023–1032年），是现存最早的宋代木构大殿之一。1961年列为全国重点文物保护单位。",
      en: "Jinci's origins predate the Northern Wei; its Hall of the Holy Mother was built in the Northern Song (1023–1032) and is among the earliest surviving Song timber halls. It was listed as a national key cultural relic in 1961.",
    },
    location: { lat: 37.7086, lng: 112.4586, placeName: { zh: "太原市晋源区", en: "Jinyuan, Taiyuan" } },
    category: "temple",
    media: [
      { key: "sites/jinci-temple/holy-mother-hall.jpg", type: "image", isThumbnail: true, alt: { zh: "圣母殿", en: "Hall of the Holy Mother" } },
      { key: "sites/jinci-temple/attendants.jpg", type: "image", alt: { zh: "宋代侍女彩塑", en: "Song-dynasty painted attendants" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "hanging-temple",
    name: { zh: "悬空寺", en: "Hanging Temple" },
    summary: {
      zh: "恒山金龙峡绝壁上凌空而建的三教合一寺庙。",
      en: "A cliff-hugging monastery of the three teachings, suspended over Jinlong Gorge on Mount Heng.",
    },
    description: {
      zh: "悬空寺建于恒山金龙峡西崖峭壁间，以木质栈道与立柱托举楼阁，凌空欲飞。寺内同时供奉佛、道、儒三家，是中国现存少见的三教合一寺院。",
      en: "Built into the western cliff of Jinlong Gorge on Mount Heng, the Hanging Temple perches on timber walkways and slender props that seem to defy gravity. It enshrines Buddhist, Daoist, and Confucian figures together, a rare temple of the three teachings.",
    },
    history: {
      zh: "悬空寺的起源可追溯至北魏后期，历代均有修葺，现存建筑体现了后世重修的面貌。其崖壁选址、嵌入岩体的木梁和相连的楼阁，共同构成独特的建筑体系。",
      en: "The monastery's origins reach back to the late Northern Wei. Later repairs shaped the surviving buildings. Its cliff setting, rock-embedded timber beams and connected pavilions form a distinctive architectural system.",
    },
    location: { lat: 39.6667, lng: 113.705, placeName: { zh: "大同市浑源县", en: "Hunyuan County, Datong" } },
    category: "temple",
    media: [
      { key: "sites/hanging-temple/cliff.jpg", type: "image", isThumbnail: true, alt: { zh: "悬空寺全景", en: "The Hanging Temple on the cliff" } },
      { key: "sites/hanging-temple/walkway.jpg", type: "image", alt: { zh: "悬空栈道", en: "Suspended walkway" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "wooden-pagoda-of-yingxian",
    name: { zh: "应县木塔", en: "Wooden Pagoda of Yingxian" },
    summary: {
      zh: "世界现存最高最古的全木结构楼阁式塔。",
      en: "The tallest and oldest surviving all-timber pavilion-style pagoda in the world.",
    },
    description: {
      zh: "应县木塔全称佛宫寺释迦塔，通高约67米，塔身以木构榫卯、梁柱与斗拱相互连接。外观五层，内部连同暗层共九层。历经近千年的环境变化与修缮，它是认识辽代木构技术的重要实物。",
      en: "Formally the Sakyamuni Pagoda of Fogong Temple, the roughly 67-metre tower joins timber columns, beams and bracket sets into a complex framework. Five visible storeys conceal intermediate levels, giving nine in total. Its long history of change and maintenance makes it an important example of Liao timber construction.",
    },
    history: {
      zh: "木塔建于辽清宁二年（1056年），是辽代建筑的代表作。1961年列为全国重点文物保护单位，被誉为中国现存古代木构建筑的瑰宝。",
      en: "Erected in 1056 during the Liao dynasty, the pagoda is a masterwork of Liao architecture. Listed as a national key cultural relic in 1961, it is prized as a jewel of surviving ancient Chinese timber building.",
    },
    location: { lat: 39.5606, lng: 113.167, placeName: { zh: "朔州市应县", en: "Ying County, Shuozhou" } },
    category: "pagoda",
    media: [
      { key: "sites/wooden-pagoda-of-yingxian/tower.jpg", type: "image", isThumbnail: true, alt: { zh: "应县木塔", en: "The Wooden Pagoda of Yingxian" } },
      { key: "sites/wooden-pagoda-of-yingxian/bracket-sets.jpg", type: "image", alt: { zh: "木塔斗拱", en: "Timber bracket sets" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "guanque-tower",
    name: { zh: "鹳雀楼", en: "Guanque Tower" },
    summary: {
      zh: "黄河之畔的历史名楼，因王之涣《登鹳雀楼》而名扬天下。",
      en: "A storied tower on the Yellow River, immortalized by Wang Zhihuan's poem 'Ascending the Stork Tower'.",
    },
    description: {
      zh: "鹳雀楼耸立于黄河东岸，登临可远眺河山，是中国古代四大名楼之一。唐代诗人王之涣“欲穷千里目，更上一层楼”的名句即出于此，使其成为登高望远、励志进取的文化象征。",
      en: "Rising on the eastern bank of the Yellow River, Guanque Tower commands sweeping views of river and mountain and ranks among China's four great towers. The Tang poet Wang Zhihuan's lines 'to see a thousand li farther, climb one more storey' were composed here, making it a cultural emblem of aspiration.",
    },
    history: {
      zh: "楼始建于北周，唐宋时期为登览胜地，后毁于元代战火。现存建筑为2002年在原址附近重建，恢复了唐代楼阁风貌。",
      en: "First built in the Northern Zhou and a celebrated lookout in Tang and Song times, the original tower was lost to war in the Yuan. The present structure, rebuilt near the site in 2002, restores its Tang pavilion appearance.",
    },
    location: { lat: 34.85, lng: 110.44, placeName: { zh: "运城市永济市", en: "Yongji, Yuncheng" } },
    category: "tower",
    media: [
      { key: "sites/guanque-tower/tower.jpg", type: "image", isThumbnail: true, alt: { zh: "鹳雀楼", en: "Guanque Tower" } },
      { key: "sites/guanque-tower/yellow-river.jpg", type: "image", alt: { zh: "黄河远眺", en: "View of the Yellow River" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "mianshan",
    name: { zh: "绵山", en: "Mianshan" },
    summary: {
      zh: "介休名山，相传为寒食节起源地，山水与人文交融。",
      en: "A famous mountain near Jiexiu, said to be the birthplace of the Cold Food Festival, blending scenery and legend.",
    },
    description: {
      zh: "绵山又称介山，山势险峻，古刹悬于崖壁，泉瀑幽深。相传春秋名士介子推携母隐居于此，后人为纪念他形成寒食禁火之俗，使绵山成为寒食清明文化的重要发源地。",
      en: "Also called Jieshan, Mianshan rises in steep ridges where ancient temples cling to the cliffs above deep springs and waterfalls. The Spring-and-Autumn recluse Jie Zitui is said to have hidden here with his mother, and the custom of the Cold Food Festival grew from his memory, making the mountain a key source of that tradition.",
    },
    history: {
      zh: "绵山的人文历史可追溯至春秋时期，历代建有寺观庙宇。经现代修复与开发，成为集自然景观与寒食清明文化于一体的名胜。",
      en: "Mianshan's cultural history reaches back to the Spring and Autumn period, and temples and shrines were built here across the dynasties. Modern restoration has made it a scenic destination uniting natural landscape with Cold Food and Qingming heritage.",
    },
    location: { lat: 36.85, lng: 111.9, placeName: { zh: "晋中市介休市", en: "Jiexiu, Jinzhong" } },
    category: "sacred-mountain",
    media: [
      { key: "sites/mianshan/cliff-temples.jpg", type: "image", isThumbnail: true, alt: { zh: "绵山悬崖古刹", en: "Cliffside temples of Mianshan" } },
      { key: "sites/mianshan/waterfall.jpg", type: "image", alt: { zh: "绵山瀑布", en: "Waterfall on Mianshan" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "huayan-temple",
    name: { zh: "华严寺", en: "Huayan Temple" },
    summary: {
      zh: "大同城内的辽金古刹，以朝东的布局、金代大殿与辽代彩塑闻名。",
      en: "A Liao-Jin monastery in Datong, known for its east-facing layout, Jin great hall and Liao sculpture.",
    },
    description: {
      zh: "华严寺依《华严经》而得名，因契丹旧俗坐西朝东，格局独特。大雄宝殿是中国现存最大的辽金木构佛殿之一，薄伽教藏殿内的辽代天宫楼阁与合掌露齿菩萨像尤为珍贵。",
      en: "Named after the Huayan Sutra, the temple follows the old Khitan custom of facing east, giving it an unusual layout. Its Mahavira Hall is among the largest surviving Liao-Jin timber Buddhist halls, and the Liao-era celestial pavilions and the smiling, palm-joined bodhisattva in the sutra library are especially prized.",
    },
    history: {
      zh: "华严寺始建于辽代重熙七年（1038年），金代重修，是辽金时期皇家宗庙性质的寺院。1961年列为全国重点文物保护单位。",
      en: "Founded in 1038 during the Liao and rebuilt under the Jin, Huayan Temple served in part as a dynastic ancestral shrine. It was listed as a national key cultural relic in 1961.",
    },
    location: { lat: 40.09, lng: 113.287, placeName: { zh: "大同市", en: "Datong" } },
    category: "temple",
    media: [
      { key: "sites/huayan-temple/mahavira-hall.jpg", type: "image", isThumbnail: true, alt: { zh: "大雄宝殿", en: "Mahavira Hall" } },
      { key: "sites/huayan-temple/bodhisattva.jpg", type: "image", alt: { zh: "合掌露齿菩萨", en: "Smiling palm-joined bodhisattva" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "qiao-family-compound",
    name: { zh: "乔家大院", en: "Qiao Family Compound" },
    summary: {
      zh: "祁县晋商巨贾的深宅大院，北方民居建筑的典范。",
      en: "The grand courtyard mansion of a Shanxi merchant family in Qi County, a model of northern residential architecture.",
    },
    description: {
      zh: "乔家大院是清代晋商乔致庸家族的宅邸，由六个大院、二十个小院、三百余间房屋组成，布局严谨，砖雕木雕精美，被誉为“北方民居建筑的一颗明珠”。",
      en: "Home of the Qing merchant Qiao Zhiyong's family, the compound comprises six large courtyards, twenty smaller ones, and over three hundred rooms in a rigorously planned layout, adorned with fine brick and wood carving—hailed as a pearl of northern residential architecture.",
    },
    history: {
      zh: "大院始建于清乾隆年间，历经同治、光绪及民国多次扩建而成。作为晋商文化的实物见证，现辟为民俗博物馆，并因影视作品而广为人知。",
      en: "Begun in the Qianlong reign of the Qing and expanded through the Tongzhi, Guangxu, and Republican eras, the compound is a tangible witness to Shanxi merchant culture. It now serves as a folk museum and is widely known through film and television.",
    },
    location: { lat: 37.33, lng: 112.55, placeName: { zh: "晋中市祁县", en: "Qi County, Jinzhong" } },
    category: "residence",
    media: [
      { key: "sites/qiao-family-compound/courtyard.jpg", type: "image", isThumbnail: true, alt: { zh: "乔家大院院落", en: "Courtyards of the Qiao compound" } },
      { key: "sites/qiao-family-compound/carvings.jpg", type: "image", alt: { zh: "砖雕装饰", en: "Brick-carved decoration" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "yongle-palace",
    name: { zh: "永乐宫", en: "Yongle Palace" },
    summary: {
      zh: "芮城元代道教宫观，以精美的元代壁画冠绝天下。",
      en: "A Yuan-dynasty Daoist temple in Ruicheng, celebrated for its supreme wall paintings.",
    },
    description: {
      zh: "永乐宫是为纪念道教全真派祖师吕洞宾而建的宫观，三清殿内的《朝元图》壁画高逾四米、绵延近百米，绘神仙近三百尊，线条遒劲、气势恢宏，是中国现存最杰出的古代壁画之一。",
      en: "Built to honour the Quanzhen Daoist patriarch Lü Dongbin, Yongle Palace houses the 'Homage to the Origin' murals in its Sanqing Hall—over four metres tall and nearly a hundred metres long, depicting some three hundred deities with vigorous line and grand scale, among the finest surviving ancient murals in China.",
    },
    history: {
      zh: "永乐宫始建于元代（13世纪中叶），历时百余年建成。20世纪50年代因三门峡水库工程，整座宫观连同壁画被整体搬迁至芮城现址，成为文物保护史上的壮举。",
      en: "Construction began in the mid-13th century Yuan dynasty and spanned more than a hundred years. In the 1950s, to make way for the Sanmenxia reservoir, the entire temple and its murals were relocated intact to the present site at Ruicheng—a landmark feat of heritage preservation.",
    },
    location: { lat: 34.889, lng: 110.463, placeName: { zh: "运城市芮城县", en: "Ruicheng County, Yuncheng" } },
    category: "temple",
    media: [
      { key: "sites/yongle-palace/sanqing-hall.jpg", type: "image", isThumbnail: true, alt: { zh: "三清殿", en: "Sanqing Hall" } },
      { key: "sites/yongle-palace/murals.jpg", type: "image", alt: { zh: "朝元图壁画", en: "'Homage to the Origin' murals" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  {
    slug: "guangsheng-temple",
    name: { zh: "广胜寺", en: "Guangsheng Temple" },
    summary: {
      zh: "洪洞名刹，以琉璃飞虹塔与元代戏曲壁画著称。",
      en: "A famed monastery in Hongtong, known for its glazed Flying Rainbow Pagoda and Yuan opera murals.",
    },
    description: {
      zh: "广胜寺分上寺、下寺与水神庙三处。上寺的飞虹塔饰以彩色琉璃；水神庙明应王殿内的元代壁画保存了珍贵的戏曲演出图像，是认识古代戏剧与地方生活的重要资料。",
      en: "Guangsheng comprises upper and lower monasteries and a Water God temple. The Flying Rainbow Pagoda is decorated with coloured glaze, while Yuan murals in the Water God temple preserve valuable theatrical imagery and evidence of local life.",
    },
    history: {
      zh: "广胜寺始建于东汉，历代重修，现存飞虹塔为明代重建。寺内曾藏珍贵的金代《赵城金藏》佛经。1961年列为全国重点文物保护单位。",
      en: "Founded in the Eastern Han and rebuilt across the dynasties, its present Flying Rainbow Pagoda dates to the Ming. The temple once held the precious Jin-dynasty Zhaocheng Canon of Buddhist scriptures. It was listed as a national key cultural relic in 1961.",
    },
    location: { lat: 36.25, lng: 111.73, placeName: { zh: "临汾市洪洞县", en: "Hongtong County, Linfen" } },
    category: "temple",
    media: [
      { key: "sites/guangsheng-temple/flying-rainbow-pagoda.jpg", type: "image", isThumbnail: true, alt: { zh: "飞虹塔", en: "Flying Rainbow Pagoda" } },
      { key: "sites/guangsheng-temple/opera-mural.jpg", type: "image", alt: { zh: "元代戏曲壁画", en: "Yuan-dynasty opera mural" } },
    ],
    published: true,
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  },
  ...additionalSites,
].map((site) => ({
  ...site,
  summary: { ...site.summary, en: internationalIntroductions[site.slug]?.summary ?? site.summary.en },
  description: { ...site.description, en: internationalIntroductions[site.slug]?.description ?? site.description.en },
  history: { ...site.history, en: internationalIntroductions[site.slug]?.history ?? site.history.en },
  media: heritagePhotos[site.slug]?.length ? heritagePhotos[site.slug] : site.media,
} as HeritageSiteSeed));

/** The number of curated Heritage_Site entries in the launch seed. */
export const heritageSiteSeedCount: number = heritageSiteSeed.length;
