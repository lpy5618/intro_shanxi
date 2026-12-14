import type { HeritageSite } from "@shanxi/shared";

export const additionalSites: Omit<HeritageSite, "_id">[] = [
  {
    slug: "xiaoxitian", name: { zh: "隰县小西天", en: "Xiaoxitian" },
    summary: { zh: "山间小殿藏着层层天宫，明代悬塑把佛国铺向屋顶。", en: "A hillside sanctuary where Ming suspended sculptures create a celestial world." },
    description: { zh: "小西天原名千佛庵，位于隰县凤凰山。大雄宝殿内，彩塑从主尊向壁面与梁架间延伸，人物、楼阁、祥云相互穿插。它的震撼并不来自庙宇的规模，而来自一个有限空间里近乎无尽的细节。", en: "Originally named Qianfo An, Xiaoxitian stands on Phoenix Hill in Xi County. Its main hall combines figures, miniature pavilions and clouds in an extraordinary suspended sculptural ensemble." },
    history: { zh: "寺院创建于明末，现存建筑与彩塑展现明清之际的营造和艺术传统。作为《黑神话：悟空》的现实取景地，小西天被更多人认识；真正的古迹则有自己独立于游戏的宗教与地方历史。", en: "Founded in the late Ming, the monastery preserves architecture and sculpture associated with the Ming–Qing transition. Black Myth: Wukong brought renewed attention to a sanctuary with its own religious and local history." },
    location: { lat: 36.70159, lng: 110.92666, placeName: { zh: "临汾市隰县凤凰山", en: "Phoenix Hill, Xi County, Linfen" } },
  },
  {
    slug: "jade-emperor-temple", name: { zh: "府城玉皇庙", en: "Fucheng Jade Emperor Temple" },
    summary: { zh: "晋城村落中的道教艺术宝库，二十八星宿让天上的星辰有了面孔。", en: "A village Daoist temple whose Twenty-Eight Mansions give faces to the stars." },
    description: { zh: "府城玉皇庙位于泽州县府城村，院落与殿堂保存着不同年代的建筑和彩塑。最引人注目的是二十八星宿造像：星辰被化作姿态各异的人物，并融入与动物有关的形象，是元代彩塑的重要遗存。", en: "The temple in Fucheng village preserves buildings and sculpture from several periods. Its Yuan-era Twenty-Eight Mansions transform stellar constellations into expressive figures with animal associations." },
    history: { zh: "玉皇庙历经宋、金、元等时期营建与后世修整。这里的二十八星宿彩塑为《黑神话：悟空》的角色美术提供了现实参照，游戏中的亢金龙与这套星宿文化有关，但数字角色并不等同于某一尊古代塑像。", en: "Built and renewed across the Song, Jin, Yuan and later periods, the temple supplied artistic references for Black Myth: Wukong. Its stellar iconography is connected with Kang-Jin Loong, without making a digital character identical to an ancient statue." },
    location: { lat: 35.54639, lng: 112.93667, placeName: { zh: "晋城市泽州县金村镇府城村", en: "Fucheng village, Zezhou, Jincheng" } },
  },
  {
    slug: "gaoping-tiefo-temple", name: { zh: "高平铁佛寺", en: "Gaoping Tiefo Temple" },
    summary: { zh: "二十四诸天的明代彩塑，以夸张面容、翻卷衣纹和强烈动势令人难忘。", en: "Ming guardian sculptures with striking faces, swirling garments and dramatic movement." },
    description: { zh: "铁佛寺位于高平市米西村。殿内的二十四诸天彩塑把人物表情、甲胄、飘带与姿态推向极具表现力的程度。与端坐的主尊相比，这些护法形象更像一群正在行动的人物，让静止的泥塑具有戏剧般的张力。", en: "At Mixi village in Gaoping, the Twenty-Four Heavenly Guardians combine expressive faces, armour and flowing ribbons. Their energetic poses create a dramatic contrast with seated sacred figures." },
    history: { zh: "铁佛寺保存了明代彩塑艺术的重要作品，塑像内部的骨架与外部泥层共同支撑复杂的姿态。这里的造像是《黑神话：悟空》的美术参考之一；游戏的奇幻表达并不改变它们作为佛教护法造像的原本身份。", en: "Its Ming sculptures use internal supports and modelled clay to sustain complex poses. They provided artistic references for Black Myth: Wukong, while remaining Buddhist guardian images in their original setting." },
    location: { lat: 35.76581, lng: 112.96838, placeName: { zh: "晋城市高平市米山镇米西村", en: "Mixi village, Gaoping, Jincheng" } },
  },
  {
    slug: "foguang-temple", name: { zh: "佛光寺", en: "Foguang Temple" },
    summary: { zh: "东大殿的唐代木构、彩塑与壁画，让九世纪的营造成为可以亲眼观察的实物。", en: "A Tang timber hall where architecture, sculpture and painting survive together." },
    description: { zh: "佛光寺位于五台县，东大殿建于唐大中十一年（857年），宽大的出檐与雄健斗拱构成舒展的轮廓。寺内不同年代的殿堂、造像与碑刻，共同构成中国古建筑研究中的重要现场。", en: "The East Great Hall, dated 857, is a major surviving Tang timber building. Deep eaves and substantial brackets define its silhouette, while other halls, sculptures and inscriptions add layers to the temple's history." },
    history: { zh: "佛光寺的创建早于现存东大殿，唐代以后仍不断营建。1937年的建筑调查使东大殿受到广泛学术关注。佛光寺属于五台山世界遗产的重要组成部分，也是山西官方“跟着悟空游山西”线路中的古建站点。", en: "The monastery predates its surviving Tang hall and continued to develop later. A 1937 architectural survey brought the hall wide scholarly attention. It forms part of Mount Wutai's World Heritage landscape and the official Wukong-themed heritage route." },
    location: { lat: 38.86917, lng: 113.38778, placeName: { zh: "忻州市五台县豆村镇", en: "Doucun, Wutai County, Xinzhou" } },
  },
  {
    slug: "nanchan-temple", name: { zh: "南禅寺", en: "Nanchan Temple" },
    summary: { zh: "一座尺度亲切的唐代大殿，以木构与彩塑留住早期寺院的空间气质。", en: "An intimate Tang hall preserving early timber architecture and sacred sculpture." },
    description: { zh: "南禅寺位于五台县，大佛殿重建于唐建中三年（782年），是认识早期中国木构建筑的重要实物。殿堂体量不大，却能清楚展示柱、斗拱、屋顶与造像如何一起组织一个庄重的空间。", en: "Nanchan's main hall was rebuilt in 782. Its modest scale makes the relationship between columns, brackets, roof and sculpture especially legible." },
    history: { zh: "现存大殿保留唐代木构与彩塑，寺院其他部分则反映后世修缮。南禅寺与佛光寺常被放在一起讨论，但两者是不同地点，也不是五台山台怀镇寺院群中的同一座建筑。这里作为唐代古建延伸阅读收录，不以未经核实的游戏场景对应作宣传。", en: "The surviving hall preserves Tang timber work and sculpture alongside later repairs. Nanchan and Foguang are separate places, distinct from the Taihuai temple cluster. This guide includes Nanchan as architectural context rather than claiming an unverified game-scene match." },
    location: { lat: 38.70111, lng: 113.11389, placeName: { zh: "忻州市五台县阳白乡", en: "Yangbai, Wutai County, Xinzhou" } },
  },
  {
    slug: "shuanglin-temple", name: { zh: "双林寺", en: "Shuanglin Temple" },
    summary: { zh: "平遥城外的彩塑世界，菩萨、罗汉与护法各有性格，不只是古城旅行的配角。", en: "Expressive clay figures outside Pingyao, from serene bodhisattvas to vivid guardians." },
    description: { zh: "双林寺位于平遥古城西南，现存彩塑以明代作品为主。不同殿堂中的人物或安静、或威严、或富有生活气息，细致的手势与衣纹使它们不只是成组陈列的宗教形象，也成为可以逐一观察的艺术作品。", en: "Southwest of Pingyao, Shuanglin preserves a rich collection of mostly Ming painted sculptures. Distinctive expressions, gestures and drapery reward close comparison across the halls." },
    history: { zh: "双林寺有长期的寺院历史，现存建筑和彩塑呈现多次重建与修护的积累。它与镇国寺共同纳入平遥古城世界遗产范围，也被列入山西官方“跟着悟空游山西”主题线路。", en: "The temple's surviving buildings and sculptures reflect centuries of rebuilding and care. Together with Zhenguo, it belongs to the Ancient City of Ping Yao World Heritage property and the official Wukong-themed route." },
    location: { lat: 37.1708, lng: 112.125, placeName: { zh: "晋中市平遥县桥头村", en: "Qiaotou village, Pingyao, Jinzhong" } },
  },
  {
    slug: "zhenguo-temple", name: { zh: "镇国寺", en: "Zhenguo Temple" },
    summary: { zh: "万佛殿保存五代木构与早期彩塑，在平遥城外读懂另一段古建时间。", en: "A Five Dynasties timber hall with early sculpture near Pingyao." },
    description: { zh: "镇国寺位于平遥县郝洞村，万佛殿建于北汉天会七年（963年）。低缓而深远的屋檐、粗壮的斗拱与殿内造像，使这里成为认识五代时期建筑与雕塑关系的重要地点。", en: "Zhenguo's Wanfo Hall dates to 963, during the Northern Han of the Five Dynasties period. Its deep roof, robust brackets and early figures bring structure and sculpture into a single setting." },
    history: { zh: "寺院在五代创建，后世又增建、修整。万佛殿是核心早期遗存，不能把整个院落都看成同一年建成。镇国寺是平遥古城世界遗产组成部分，并进入山西官方悟空主题旅游线路。", en: "Founded in the Five Dynasties period, Zhenguo expanded and underwent repairs later. Wanfo Hall is the key early survival, not a date for every building. The temple forms part of Ping Yao's World Heritage property and the official Wukong-themed route." },
    location: { lat: 37.28556, lng: 112.27083, placeName: { zh: "晋中市平遥县郝洞村", en: "Haodong village, Pingyao, Jinzhong" } },
  },
  {
    slug: "chongfu-temple", name: { zh: "崇福寺", en: "Chongfu Temple" },
    summary: { zh: "朔州弥陀殿把金代木构、彩塑、壁画与精巧窗棂保存在同一处。", en: "A Jin hall in Shuozhou uniting timber, sculpture, murals and intricate latticework." },
    description: { zh: "崇福寺位于朔州古城，弥陀殿是其中最值得细看的金代建筑。宽阔屋檐下，斗拱、门窗与殿内的彩塑壁画相互呼应；它的美不只在某一件文物，而在多种工艺共同完成的空间。", en: "Within Shuozhou's old town, Chongfu's Amitabha Hall combines Jin architecture with sculpture and murals. Broad eaves, brackets and lattice windows make the whole space as significant as any single object." },
    history: { zh: "寺院创建历史可追溯至唐代，现存重要殿堂则以金代遗构著称。弥陀殿建于金皇统三年（1143年），后世持续维护。崇福寺的古建筑也是《黑神话：悟空》现实美术采集受到关注的山西遗产之一。", en: "The foundation goes back to the Tang, while key surviving halls date to the Jin. Amitabha Hall was built in 1143 and maintained in later periods. Chongfu is among the Shanxi monuments associated with real-world art references for Black Myth: Wukong." },
    location: { lat: 39.3131, lng: 112.42574, placeName: { zh: "朔州市朔城区古城", en: "Old town, Shuocheng, Shuozhou" } },
  },
  {
    slug: "shanhua-temple", name: { zh: "善化寺", en: "Shanhua Temple" },
    summary: { zh: "大同古城里的辽金寺院，沿中轴线看殿堂、庭院与彩塑如何层层展开。", en: "A Liao–Jin temple sequence of halls, courts and sculpture in Datong." },
    description: { zh: "善化寺位于大同古城南部，山门、三圣殿与大雄宝殿构成清晰的空间序列。现存重要建筑跨越辽金时期，厚重的屋顶与开阔的庭院形成鲜明对照，为认识北方古代寺院布局提供了直观例子。", en: "Shanhua's entrance hall, Three Saints Hall and Mahavira Hall create a clear sequence in southern Datong. Important surviving buildings span the Liao and Jin periods, pairing substantial roofs with open courtyards." },
    history: { zh: "寺院始建于唐代，经历战乱、重建与修缮，现存核心古建主要展现辽金时代的营造。近现代修复与复建部分应与早期遗构分别理解。善化寺是山西官方“跟着悟空游山西”线路中的大同站点之一。", en: "Founded in the Tang and rebuilt after damage, Shanhua's principal historic buildings reflect Liao–Jin construction. Modern restorations and reconstructions should be distinguished from early fabric. It is a Datong stop on the official Wukong-themed route." },
    location: { lat: 40.08583, lng: 113.29361, placeName: { zh: "大同市平城区古城南部", en: "Southern old town, Pingcheng, Datong" } },
  },
].map(site => ({ ...site, category: "temple", media: [], published: true, createdAt: "2026-10-06T00:00:00.000Z", updatedAt: "2026-10-06T00:00:00.000Z" }));
