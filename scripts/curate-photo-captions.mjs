import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(await readFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), "utf8"));
const captions = {
  "xiaoxitian": [
    ["从下院仰望小西天上院", "Looking from the lower court towards the upper sanctuary"],
    ["通往千佛庵的台阶与山门", "Steps and the entrance to Qianfo An"],
    ["小西天大雄宝殿外观", "The exterior of Xiaoxitian's main hall"],
    ["大雄宝殿屋脊的吻兽", "Roof-ridge ornament on the main hall"],
    ["上下院殿堂交叠的屋顶", "Overlapping roofs of the upper and lower courts"],
    ["小西天上下院的空间层次", "The layered setting of Xiaoxitian's two courts"],
  ],
  "jade-emperor-temple": [
    ["二十八星宿彩塑：鬼金羊", "Gui Jin Yang, one of the Twenty-Eight Mansions"],
    ["二十八星宿彩塑：奎木狼", "Kui Mu Lang, one of the Twenty-Eight Mansions"],
    ["二十八星宿彩塑：危月燕", "Wei Yue Yan, one of the Twenty-Eight Mansions"],
    ["二十八星宿彩塑：心月狐", "Xin Yue Hu, one of the Twenty-Eight Mansions"],
    ["二十八星宿彩塑：亢金龙", "Kang Jin Long, one of the Twenty-Eight Mansions"],
    ["二十八星宿彩塑：胃土雉", "Wei Tu Zhi, one of the Twenty-Eight Mansions"],
  ],
  "gaoping-tiefo-temple": [
    ["铁佛寺护法彩塑与衣纹", "A guardian figure and its drapery at Tiefo"],
    ["殿内彩塑的面部与身体轮廓", "The face and silhouette of a sculpted figure"],
    ["护法造像的姿态与装饰", "A guardian's pose and ornament"],
    ["彩塑面部的强烈表现力", "An expressive sculpted face"],
    ["铁佛寺殿内的护法形象", "A guardian sculpture within the hall"],
    ["铁佛寺殿堂与院落全景", "The hall and courtyard at Tiefo Temple"],
  ],
  "foguang-temple": [
    ["佛光寺东大殿的唐代屋檐", "The Tang roof of Foguang's East Great Hall"],
    ["山间寺院的台阶与层次", "Steps and terraces in the hillside monastery"],
    ["檐下木构与匾额", "Timber construction and a plaque beneath the eaves"],
    ["东大殿柱头与斗拱", "Columns and brackets of the East Great Hall"],
    ["殿堂门板与木作细节", "Doors and timber details of the hall"],
    ["出檐与斗拱的层层衔接", "Layered brackets supporting the projecting eaves"],
  ],
  "nanchan-temple": [
    ["南禅寺大佛殿正面", "The facade of Nanchan's main hall"],
    ["大殿柱头铺作与梁架", "Brackets and beams at the main hall"],
    ["屋檐下的入口与殿门", "The entrance beneath the eaves"],
    ["殿堂侧面的柱与檐口", "A column and eaves on the side of the hall"],
    ["大佛殿转角与出檐", "The corner and projecting eaves of the main hall"],
    ["木构与瓦屋顶的交接", "Timber construction beneath the tiled roof"],
  ],
  "shuanglin-temple": [
    ["释迦殿背面的观音彩塑群", "The Guanyin sculptural ensemble behind the Shakyamuni Hall"],
    ["双林寺殿墙上的壁画遗存", "Surviving wall painting at Shuanglin"],
    ["庭院与殿堂入口", "A courtyard and hall entrance"],
    ["来访者与寺院建筑的尺度", "Visitors showing the scale of the temple buildings"],
    ["殿内彩塑的侧面轮廓", "The profile of a sculpture within a hall"],
    ["双林寺殿堂与院落", "Halls and a courtyard at Shuanglin"],
  ],
  "zhenguo-temple": [
    ["镇国寺万佛殿全景", "Wanfo Hall at Zhenguo Temple"],
    ["万佛殿檐下的斗拱", "Brackets beneath Wanfo Hall's eaves"],
    ["万佛殿主尊与两侧弟子", "The central Buddha and two disciples in Wanfo Hall"],
    ["殿内右侧天王彩塑特写", "A close view of the right-hand guardian"],
    ["万佛殿墙面的图像细节", "A detail of wall imagery in Wanfo Hall"],
    ["屋檐转角的木构层次", "Layers of timber at a roof corner"],
  ],
  "chongfu-temple": [
    ["崇福寺金代弥陀殿", "Chongfu's Jin-dynasty Amitabha Hall"],
    ["弥陀殿精巧的窗棂", "Intricate latticework at Amitabha Hall"],
    ["弥陀殿西方三圣造像", "The Western Triad sculptures in Amitabha Hall"],
    ["弥陀殿左侧壁画", "Murals on the left wall of Amitabha Hall"],
    ["弥陀殿转角斗拱", "Amitabha Hall's corner brackets"],
    ["梁架中的叉手与蜀柱", "Struts and posts in the timber framework"],
  ],
  "shanhua-temple": [
    ["善化寺殿内门窗与人物陈设", "Doors, windows and figures within Shanhua"],
    ["雨天从三圣殿前望向山门", "Looking towards the entrance hall from the Three Saints Hall in rain"],
    ["善化寺殿堂的柱廊", "A colonnade at Shanhua Temple"],
    ["善化寺旧影：历史摄影中的殿堂", "An archival photograph of a hall at Shanhua"],
    ["圆门框住寺院庭院", "A round doorway framing the temple court"],
    ["善化寺大殿与庭院", "A hall and court at Shanhua"],
  ],
  "yungang-grottoes": [
    ["石窟崖壁与周边地形", "The cave cliff and its landscape"],
    ["露天大佛与两侧造像", "The open-air Buddha and flanking figures"],
    ["岩壁中的洞口与造像", "Cave openings and figures within the cliff"],
    ["第十九窟耳洞造像侧面", "Side view of a figure in a side chamber of Cave 19"],
    ["第二十窟大佛近景", "The Buddha of Cave 20"],
    ["洞窟内部的石雕与光影", "Stone carving and light inside a cave"],
  ],
  "pingyao-ancient-city": [
    ["沿街屋顶与古城市楼", "Street roofs and the town tower"],
    ["平遥九龙壁的琉璃细节", "Glazed details of Pingyao's Nine Dragon Screen"],
    ["街巷向市楼延伸", "A street leading toward the town tower"],
    ["古城街道与今日行人", "An old-town street and its present-day visitors"],
    ["市楼与两侧商铺", "The town tower between shopfronts"],
    ["城墙、城楼与城外环境", "City walls, a tower and the landscape beyond"],
  ],
  "mount-wutai": [
    ["五台山寺院的门楼与院落", "A temple gateway and court at Wutai"],
    ["山峰环抱中的台怀地区", "The Taihuai area surrounded by peaks"],
    ["山坡与寺院共同组成的风景", "Temples within the mountain landscape"],
    ["从空中看五台山山地", "The Wutai mountains from the air"],
    ["寺院殿堂与石刻构件", "A temple hall and carved stonework"],
    ["寺院匾额与屋檐彩绘", "A temple plaque and painted eaves"],
  ],
  "jinci-temple": [
    ["树影中的圣母殿", "The Holy Mother Hall among the trees"],
    ["从一侧观看金人台", "A view of the Jinren platform"],
    ["鱼沼飞梁前的铁狮", "An iron lion before the Flying Bridge"],
    ["对越坊前的铁狮与石座", "An iron lion and pedestal before Duiyue Archway"],
    ["金人台与两侧古树", "The Jinren platform flanked by old trees"],
    ["会仙桥的桥身与栏杆", "Huixian Bridge and its balustrades"],
  ],
  "hanging-temple": [
    ["崖壁上的楼阁与木构支撑", "Cliffside pavilions and their timber supports"],
    ["寺院与岩壁的尺度对照", "The monastery in relation to the rock face"],
    ["从峡谷中看悬空寺", "The Hanging Temple from the gorge"],
    ["山体阴影中的寺院", "The monastery beneath the cliff's shadow"],
    ["峡谷、道路与崖壁建筑", "The gorge, approach and cliffside buildings"],
    ["沿山体展开的殿堂与廊道", "Halls and passages arranged along the cliff"],
  ],
  "wooden-pagoda-of-yingxian": [
    ["木塔与应县城镇环境", "The timber pagoda in its town setting"],
    ["木塔的收分轮廓与层层屋檐", "The pagoda's receding outline and repeated eaves"],
    ["远景中的木塔与寺院", "A distant view of the pagoda and temple"],
    ["木塔一层壁画局部", "A detail of a ground-level mural in the pagoda"],
    ["从上方看八角形塔顶", "The octagonal roof seen from above"],
    ["一层壁画的另一处细节", "Another detail of the ground-level murals"],
  ],
  "guanque-tower": [
    ["黄河岸边的现代重建鹳雀楼", "The reconstructed Guanque Tower near the Yellow River"],
    ["从广场望向层叠的楼檐", "The tower's layered roofs seen across the square"],
    ["鹳雀楼立面的裁切视图", "A cropped view of the tower facade"],
  ],
  "mianshan": [
    ["山崖间的道路与建筑", "Paths and buildings along the cliffs"],
    ["岩壁下的绵山景观", "A Mianshan setting beneath the rock face"],
    ["栖贤谷的山峡与步道", "The gorge and walkways of Qixian Valley"],
  ],
  "huayan-temple": [
    ["华严寺院落与屋顶的俯瞰", "An overview of Huayan's courts and roofs"],
    ["华严寺殿堂正面", "The facade of a hall at Huayan"],
    ["雪中的寺院与访客", "The temple and visitors in snow"],
    ["殿内造像与背光", "A sculpted figure and its halo inside a hall"],
    ["造像与殿内陈设", "Sculpture within the hall's interior"],
    ["院内香炉与建筑细节", "An incense burner and architectural details"],
  ],
  "qiao-family-compound": [
    ["高墙围合的院落与灯笼", "An enclosed court with hanging lanterns"],
    ["从高处看大院与周边村落", "The compound and surrounding settlement from above"],
    ["院门、匾额与来访者", "A gateway, plaque and visitors"],
    ["屋檐下的过道与生活陈设", "A covered passage and domestic displays"],
    ["门洞框住下一重院落", "A doorway framing the next courtyard"],
    ["窗棂、木作与室内陈设", "Window latticework, joinery and interior displays"],
  ],
  "yongle-palace": [
    ["永乐宫纯阳殿与庭院", "Chunyang Hall and its court"],
    ["重阳殿的立面与木构", "The facade and timber architecture of Chongyang Hall"],
    ["朝元图人物与衣纹局部", "Figures and drapery in a section of the Chaoyuan murals"],
    ["朝元图另一段人物群像", "Another group of figures in the Chaoyuan murals"],
    ["永乐宫殿堂的屋顶与柱廊", "A hall's roof and colonnade at Yongle"],
    ["朝元图长卷全景复制图", "A panoramic reproduction of the Chaoyuan murals"],
  ],
  "guangsheng-temple": [
    ["院门上方的飞虹塔", "Flying Rainbow Pagoda above the gateway"],
    ["飞虹塔的琉璃构件近景", "A close view of the pagoda's glazed ornament"],
    ["广胜寺匾额与门楼", "The temple plaque and gateway"],
    ["元代壁画中的戏曲演出场面", "A theatrical performance in a Yuan mural"],
    ["飞虹塔的层叠轮廓", "The pagoda's tiered silhouette"],
    ["元代戏曲壁画中的表演者", "Performers depicted in a Yuan theatre mural"],
  ],
};
for (const [slug, photos] of Object.entries(manifest)) {
  for (const photo of photos) {
    const index = Number(/photo-(\d+)/.exec(photo.key)[1]) - 1;
    const caption = captions[slug]?.[index];
    if (caption) photo.alt = { zh: caption[0], en: caption[1] };
    delete photo.isThumbnail;
  }
  const heroes = { "yungang-grottoes": "02", "wooden-pagoda-of-yingxian": "02", "jade-emperor-temple": "05", "gaoping-tiefo-temple": "06", "shanhua-temple": "06" };
  const firstKey = `photo-${heroes[slug] ?? "01"}.jpg`;
  photos.sort((a, b) => a.key.endsWith(firstKey) ? -1 : b.key.endsWith(firstKey) ? 1 : a.key.localeCompare(b.key));
  photos[0].isThumbnail = true;
}
await writeFile(resolve(root, "frontend/public/PHOTO-CREDITS.json"), JSON.stringify(manifest, null, 2));
await writeFile(resolve(root, "shared/src/heritagePhotos.ts"), `// Photographs and verified license metadata from Wikimedia Commons.\nimport type { MediaRef } from "./types.js";\n\nexport const heritagePhotos: Record<string, MediaRef[]> = ${JSON.stringify(manifest, null, 2)};\n`);
console.log(`Curated ${Object.values(manifest).flat().length} credited images across ${Object.keys(manifest).length} sites.`);
