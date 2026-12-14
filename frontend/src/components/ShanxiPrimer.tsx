import type { Locale } from "@shanxi/shared";

export function ShanxiPrimer({ locale }: { locale: Locale }) {
  const english = locale === "en";
  return <section className="shanxi-primer" aria-labelledby="shanxi-primer-title" data-testid="shanxi-primer">
    <p className="site-detail__kicker">{english ? "A PLACE, NOT A SINGLE CITY" : "先认识山西"}</p>
    <h2 id="shanxi-primer-title">{english ? "Where in China is Shanxi?" : "山西在哪里，又为什么值得看？"}</h2>
    <div className="shanxi-primer__columns">
      <div><h3>{english ? "An inland province" : "中国北方的一个省"}</h3><p>{english ? "Shanxi is a province in northern China, inland and southwest of Beijing. A province is a large administrative region, roughly comparable to a state in some countries. Taiyuan is its capital; Datong, Pingyao and Jincheng are other places in this guide, not alternative names for Shanxi." : "山西位于中国北方内陆、北京的西南方向。它是一个省，不是一座城市；省会是太原，大同、平遥、晋城则是省内不同的地方。本网站介绍的名胜分布在这些不同地区。"}</p></div>
      <div><h3>{english ? "Not Shaanxi or Xi'an" : "山西，不是陕西"}</h3><p>{english ? "Shanxi and neighbouring Shaanxi are different provinces. The extra 'a' matters: Xi'an and the Terracotta Army are in Shaanxi, not Shanxi. Our story is about cliff-carved Buddhist temples, early wooden halls, colourful clay sculpture and merchant towns on the other side of that provincial border." : "山西与邻省陕西是两个不同的省。英文 Shanxi 与 Shaanxi 只差一个字母，很容易混淆；西安与兵马俑在陕西，而不是山西。这里的故事是山西的石窟、木构、彩塑与商人古城。"}</p></div>
      <div><h3>{english ? "Many histories in one landscape" : "不同年代，也有不同信仰"}</h3><p>{english ? "These places were not all built at once. A fifth-century cave, a ninth-century timber hall and a seventeenth-century sculpture belong to different worlds. Some sites are Buddhist, some Daoist, and others are homes or towns. Old buildings can also be places of worship today, rather than only museum exhibits." : "这些名胜不是在同一个时代建成的。五世纪的石窟、九世纪的木构与十七世纪的彩塑，各有不同背景。这里既有佛教与道教场所，也有住宅和城镇；一些古建今天仍是信仰生活的一部分。"}</p></div>
    </div>
    <details className="shanxi-primer__terms"><summary>{english ? "A few names and dates behind the pictures" : "图片背后的几个基础概念"}</summary>
      <dl>
        <div><dt>{english ? "Dynasty" : "朝代"}</dt><dd>{english ? "A succession of rulers associated with a ruling house. Different states sometimes ruled different parts of China at the same time; the names are not simply a nationwide sequence." : "与某个统治家族相关的历史政权。不同政权有时同时统治不同地区，因此朝代名称并不总是全国统一、更替整齐的时间线。"}</dd></div>
        <div><dt>{english ? "Tang / Ming / Qing" : "唐、明、清"}</dt><dd>{english ? "Tang: 618-907. Ming: 1368-1644. Qing: 1644-1912. These dates use the same calendar year numbering as today. CE means Common Era and uses the same numbering as AD." : "唐：618—907年；明：1368—1644年；清：1644—1912年。英文 CE 指公元，与 AD 使用相同纪年。"}</dd></div>
        <div><dt>{english ? "Buddhism / Daoism" : "佛教、道教"}</dt><dd>{english ? "Buddhism began in South Asia and spread into China. Daoism developed in China around the Dao, or 'Way', and includes religious practices and sacred figures. They are distinct traditions, not two names for the same religion." : "佛教起源于南亚，后来传入中国；道教在中国发展，以“道”为核心，并形成宗教实践与神灵体系。它们是不同传统，而非同一种宗教的两个名字。"}</dd></div>
        <div><dt>{english ? "Pagoda / painted clay sculpture" : "佛塔、彩塑"}</dt><dd>{english ? "A pagoda is a tower associated with Buddhist practice. Painted clay sculpture is built by modelling clay, often around an internal support, then adding colour. It is different from carving a statue out of a solid block of stone." : "佛塔是与佛教信仰相关的塔式建筑；彩塑通过骨架、塑泥与着色形成，与从整块石头雕出石像的工艺不同。"}</dd></div>
        <div><dt>{english ? "Black Myth: Wukong" : "《黑神话：悟空》"}</dt><dd>{english ? "A modern fantasy action game drawing on Chinese stories, including the sixteenth-century novel Journey to the West and its Monkey King. Its artists used real heritage as references. The game is an optional connection here, not required background knowledge or a historical record." : "一款借鉴中国故事与传统艺术的现代奇幻动作游戏，相关文学背景包括十六世纪小说《西游记》与孙悟空形象。游戏美术参考了现实古迹，但理解这里的名胜不需要玩过游戏，也不能把剧情当历史。"}</dd></div>
        <div><dt>{english ? "UNESCO World Heritage" : "联合国教科文组织世界遗产"}</dt><dd>{english ? "An international recognition of a place's outstanding importance. It is a heritage designation, not a statement that every building is equally old or that the site is a single attraction." : "对遗产突出价值的国际认定，并不表示遗产范围内每座建筑年代相同，也不表示它只有一处单独景点。"}</dd></div>
      </dl>
    </details>
    <div className="shanxi-primer__sources"><a href="https://subsites.chinadaily.com.cn/shanxi/overview.html" target="_blank" rel="noreferrer">{english ? "Shanxi provincial overview" : "山西概况"} ↗</a><a href="https://investinchina.chinadaily.com.cn/s/201810/27/WS5c8768ce498e27e33803a229/invest-in-shaanxi.html" target="_blank" rel="noreferrer">{english ? "Neighbouring Shaanxi" : "邻省陕西"} ↗</a></div>
  </section>;
}
