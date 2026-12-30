const render = "../assets/scenes/render/";
const life = "../assets/life/details/web/";
const collection = "https://commons.wikimedia.org/wiki/File:";
const cc = "https://creativecommons.org/";
const local = scene => "./media/civilizations/" + scene + ".webp";
const artifact = (path, title, date, credit, url, license, licenseUrl, edit) =>
  ({ path, title, date, credit, url, license, licenseUrl, edit, fit: "contain" });
const illustration = (name, title, date) => ({
  path: render + name + ".webp", fallback: render + name + ".jpg", title, date,
  credit: "中国历史时空博物馆", kind: "AI 场景示意 · 非史料"
});
const aiScene = (name, title, date, note) => ({
  path: local(name), title, date, note,
  credit: "原生 ImageGen", kind: "AI 场景示意 · 非史料"
});
const landscape = (name, title, date, credit, url, license, licenseUrl) =>
  ({ path: local(name), title, date, credit, url, license, licenseUrl, kind: "现代遗址照片" });

const scenes = {
  qin: {
    path: "../assets/relics/photos/terracotta-warrior.jpg", title: "秦始皇帝陵兵马俑",
    date: "秦代遗存 · 陵园军阵", credit: "TarnishedPath", kind: "考古遗址照片",
    url: collection + "Terracotta_warriors.jpg", license: "CC BY-SA 4.0", licenseUrl: cc + "licenses/by-sa/4.0/"
  },
  han: illustration("han", "汉代都城艺术想象", "汉代通景"),
  changan: illustration("han-life", "汉·长安一日", "西汉都城生活通景"),
  hanHouse: artifact(life + "han-house.webp", "汉代釉陶房屋模型", "公元前206年—公元220年 · 馆藏断代",
    "Hiart／檀香山艺术博物馆", collection + "Model_of_a_house,_Han_dynasty,_earthenware_with_glaze,_Honolulu_Museum_of_Art.JPG",
    "CC0", cc + "publicdomain/zero/1.0/"),
  hanCart: artifact(life + "han-transport.webp", "东汉陶马与车", "公元25—220年 · 东汉",
    "Gary Todd／中国国家博物馆", collection + "Eastern_Han_Pottery_Cart_%26_Horse.jpg", "CC0", cc + "publicdomain/zero/1.0/"),
  hanWork: artifact(life + "han-work.webp", "东汉纺织题材画像石", "公元25—220年 · 东汉",
    "Augustohai／徐州汉画像石艺术馆", collection + "%E7%BA%BA%E7%BB%8700235.jpg", "CC BY-SA 4.0", cc + "licenses/by-sa/4.0/"),
  xinHuoQuan: {
    path: "./media/civilizations/xin-huoquan-catalog.svg",
    title: "新莽货泉",
    date: "货泉币种始于公元14年 · 此件具体铸年未载",
    credit: "国立历史博物馆藏品 78-00928",
    url: "https://collections.culture.tw/Object?RNO=NzgtMDA5Mjg%3D&SYSUID=14",
    kind: "馆藏文字卡",
    fit: "contain"
  },
  quadrigatus: artifact(local("quadrigatus"), "罗马共和国四马车银币", "约公元前225—212年 · 铸造断代",
    "Jona Lendering／维也纳艺术史博物馆", "https://www.livius.org/pictures/a/roman-coins/coin-of-janus",
    "CC0", cc + "publicdomain/zero/1.0/", "缩放并转 WebP"),
  denarius: artifact(local("denarius"), "罗马共和国第纳尔银币", "约公元前211—150年 · 铸造断代",
    "Stuart Noon／Portable Antiquities Scheme", collection + "Roman_Republican_silver_denarius._(FindID_274385).jpg",
    "CC BY-SA 2.0", cc + "licenses/by-sa/2.0/", "裁去照片外缘量尺并转 WebP"),
  octavian: artifact(local("octavian"), "屋大维发行的第纳尔银币", "公元前28年铸造 · 帝国开端前一年",
    "Classical Numismatic Group, Inc.", collection + "Augustus,_denarius,_28_BC,_RIC_I_275a.jpg",
    "CC BY-SA 2.5", cc + "licenses/by-sa/2.5/"),
  villa: {
    path: local("augustan-villa"), title: "博斯科特雷卡塞皇室别墅壁画",
    date: "公元前1世纪最后十年绘制 · 维苏威火山喷发前遗存",
    credit: "大都会艺术博物馆", kind: "壁画照片", fit: "contain",
    url: "https://www.metmuseum.org/art/collection/search/775572",
    license: "公有领域", licenseUrl: "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access"
  },
  pompeii: landscape("pompeii-forum", "庞贝广场与维苏威火山", "古城于公元79年被掩埋 · 现代遗址现貌",
    "Commonists", collection + "Forum_(Pompeii)_and_the_Vesuvio.jpg", "CC BY-SA 4.0", cc + "licenses/by-sa/4.0/"),
  republicLife: aiScene("roman-republic-life-202bce", "意大利中部的市集",
    "公元前202年档 · 罗马共和国生活背景",
    "街市生活的艺术想象，与同档的扎马之战分开展示。"),
  augustanItaly: aiScene("augustan-italy-life", "奥古斯都时期的意大利庭院",
    "公元前27年—公元14年 · 庭院生活背景",
    "以柱廊和庭院表现时期氛围。画面未指向特定宅邸或年份。"),
  hanResidentialCourt: {
    ...aiScene("han-xin-residential-court", "西汉末至新朝初的住家庭院",
      "西汉末至新朝初 · 约公元前后北方住宅背景",
      "三杨庄的院落遗址为分期线索。此处的木构、瓦屋和庭院是建筑类型示意，房屋细节由画面创作。"),
    contextUrl: "https://www.cambridge.org/core/journals/antiquity/article/abs/sanyangzhuang-early-farming-and-a-han-settlement-preserved-beneath-yellow-river-flood-deposits/D33907BB6863D24F9CD455ED98590431"
  },
  hanGate: {
    ...aiScene("eastern-han-luoyang-gate", "东汉洛阳外城门",
      "公元2世纪 · 东汉都城的城门背景",
      "以外城出入口、夯土城垣和木构门楼表现城门通行功能。门道与楼屋形制为想象。"),
    contextUrl: "https://www.gdwsw.gov.cn/wsgdxxyt/content/post_41497.html"
  },
  portaNigra: {
    ...landscape("porta-nigra", "特里尔罗马城门（黑门）",
      "约公元170年建造 · 2021年遗址照片", "© Thomas Wolf",
      collection + "Porta_Nigra_morgens.jpg", "CC BY-SA 3.0 DE", cc + "licenses/by-sa/3.0/de/"),
    note: "位于今德国特里尔，属罗马帝国城市防御与通行设施。照片保留遗址现貌，包括后世与现代环境。",
    edit: "由开放照片等比转 WebP",
    contextUrl: "https://www.lmu.de/en/about-lmu/structure/central-university-administration/media-relations-and-communications/press-room/press-release/porta-nigra-securely-dated-9977fc4c.html"
  },
  hanSilk: {
    ...artifact(local("han-woven-silk"), "动物纹铭文锦",
      "公元1—3世纪 · 大都会艺术博物馆断代", "大都会艺术博物馆藏 2003.385a–e",
      "https://www.metmuseum.org/art/collection/search/65598", "公有领域",
      "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access", "等比缩放并转 WebP"),
    note: "中国经面复合平纹丝织品。馆方以东汉归类，标本断代跨至3世纪；用途及具体织造年未定。"
  },
  romanEgyptTextile: {
    ...artifact(local("roman-egypt-wool-linen"), "归属埃及的毛麻织物残片",
      "公元3世纪 · 大都会艺术博物馆断代", "大都会艺术博物馆藏 90.5.589",
      "https://www.metmuseum.org/art/collection/search/444068", "公有领域",
      "https://www.metmuseum.org/about-the-met/policies-and-documents/open-access", "等比缩放并转 WebP"),
    note: "这是罗马帝国时期归属埃及的毛与亚麻织物，馆方记录平纹与纬线起圈。同档用于比较织物组织，具体织造年未载。"
  },
  pompeiiBefore: {
    ...aiScene("pompeii-before-eruption-79ce", "喷发前的庞贝街市",
      "公元79年 · 维苏威火山喷发前的生活背景",
      "街巷构图为示意，喷发纪事按原资料精度展示。"),
    contextUrl: "https://pompeiisites.org/en/excavations-plan-en/shops/"
  },
  hanRoad: {
    path: life + "han-travel.webp", fallback: life + "han-travel.jpg",
    title: "汉代骑行", date: "汉代 · 骑马出行方式示意", credit: "中国历史时空博物馆",
    kind: "AI 场景示意 · 非史料",
    note: "沿用馆内汉代出行图。骑者、城门及道路只作情境想象。"
  },
  romanRoad: {
    ...aiScene("early-roman-road-cart", "早期罗马帝国的马车运输",
      "早期罗马帝国 · 套马车载货出行背景",
      "对照骑乘与车运两种方式。车夫、车辆与村路均为情境想象。"),
    contextUrl: "https://www.metmuseum.org/art/collection/search/248157"
  },
  luoyangMarket: {
    ...aiScene("eastern-han-luoyang-market", "东汉洛阳市井",
      "公元79年档 · 东汉洛阳市集生活背景",
      "街道、商铺及人物为时期想象，未指向同年某条街巷的实况。"),
    contextUrl: "https://www.gdwsw.gov.cn/wsgdxxyt/content/post_41497.html"
  },
  changanPanorama: {
    ...aiScene("western-han-changan-panorama", "西汉长安城市全景",
      "公元前1世纪后期 · 西汉都城背景",
      "由高处斜看夯土墙、街巷和高台宫殿的艺术想象。山势与建筑位置、形制只作示意。"),
    contextUrl: "https://www.cass.cn/xueshuchengguo/xscg_lsyjy/202109/t20210927_5363422.shtml"
  },
  romePanorama: {
    ...aiScene("rome-augustan-panorama", "奥古斯都时期的罗马全景",
      "公元前27年—公元14年 · 罗马城市背景",
      "从高处俯瞰台伯河畔的艺术想象。河道、桥梁与建筑组合用于表现城市尺度。"),
    contextUrl: "https://www.metmuseum.org/essays/augustan-rule-27-b-c-14-a-d"
  },
  colosseum: landscape("colosseum", "罗马弗拉维圆形剧场", "公元80年开幕 · 现代遗址现貌",
    "Gilbert Bochenek", collection + "Colosseum_at_sunset-Rome.JPG", "CC BY 3.0", cc + "licenses/by/3.0/")
};

// Scene assignments use the period represented in the caption. An artefact can
// be a period reference even when its exact fabrication year is broad or earlier.
const byStop = {
  "b221": ["qin", "quadrigatus"],
  "b218": ["qin", "quadrigatus"],
  "b209": ["qin", "denarius"],
  "b206": ["hanHouse", "denarius"],
  "b202": ["han", "denarius"],
  "b2c": ["changan", "denarius"],
  "b27": ["changan", "octavian"],
  "b1": ["changan", "villa"],
  "c1": ["changan", "villa"],
  "c9": ["changan", "villa"],
  "c14": ["xinHuoQuan", "villa"],
  "c25": ["hanCart", "villa"],
  "c79": ["hanCart", "pompeii"],
  "c105": ["hanWork", "colosseum"],
  "c184": ["hanCart", "colosseum"],
  "c220": ["hanWork", "colosseum"]
};

// Date-limited illustrations use the original period-appropriate photos as references.
const rightIllustrations = {
  b202: scenes.republicLife,
  b27: scenes.augustanItaly,
  b1: scenes.augustanItaly,
  c1: scenes.augustanItaly,
  c9: scenes.augustanItaly,
  c14: scenes.augustanItaly,
  c79: scenes.pompeiiBefore
};

function originalSceneFor(stop, lane) {
  return scenes[byStop[stop]?.[lane === "cn" ? 0 : 1]];
}

const pas = "Portable Antiquities Scheme／The Trustees of the British Museum";
const cng = "Classical Numismatic Group, Inc.";
const todd = "Gary Lee Todd";
const coin = (key, title, date, credit, source, license, licensePath, note, contextUrl) => ({
  ...artifact(local("coin-" + key), title, date, credit, source, license,
    licensePath.startsWith("https:") ? licensePath : cc + licensePath, "币面取景并转 WebP"),
  note, contextUrl
});
const cash = {
  qin: coin("qin", "秦半两", "约公元前221—208年 · 藏品断代", todd,
    collection + "026_S-83_Qin_Ban_Liang,_221-208_BC,_30mm.jpg", "CC0", "publicdomain/zero/1.0/"),
  qinContinued: coin("qin", "秦式半两", "约公元前221—208年 · 藏品断代", todd,
    collection + "026_S-83_Qin_Ban_Liang,_221-208_BC,_30mm.jpg", "CC0", "publicdomain/zero/1.0/",
    "半两币制延续到汉初。展品铸造断代早于前206年这一档。", "https://vazcollections.si/en/predmeti/kovanec-banliang-9-4/"),
  westHan: coin("west-han", "西汉郡国五铢", "五铢币制自公元前118年开始 · 该图取西汉藏品一枚", todd + "／上海博物馆",
    collection + "Western_Han_Wuzhu_Coins.jpg", "CC0", "publicdomain/zero/1.0/",
    "这枚标作西汉郡国五铢，取其说明西汉币制。具体铸年未载。"),
  sanGuan: coin("san-guan", "西汉上林三官五铢", "上林三官五铢自公元前113年始铸 · 此件具体铸年未载", "CZDK",
    collection + "Shang_Lin_San_Guan_Wu_Zhu.jpg", "CC BY-SA 3.0", "licenses/by-sa/3.0/",
    "显示西汉中央统一铸币后的币类。", "https://www.shanghaimuseum.net/mu/frontend/pg/article/id/CI00000775"),
  sanGuanEnd: coin("san-guan", "西汉上林三官五铢", "上林三官五铢自公元前113年始铸 · 此件具体铸年未载", "CZDK",
    collection + "Shang_Lin_San_Guan_Wu_Zhu.jpg", "CC BY-SA 3.0", "licenses/by-sa/3.0/",
    "公元9年新朝建立后废止旧五铢。此图表现改制前的西汉币制。", "https://www.chnmuseum.cn/zp/zpml/hb/202008/t20200824_247119.shtml"),
  eastHan: coin("east-han", "东汉五铢", "东汉（公元25—220年） · 邯郸博物馆展陈断代", todd + "／邯郸博物馆",
    collection + "Eastern_Han_Ancient_Chinese_Wuzhu_Coins_(15440331863).jpg", "CC0", "publicdomain/zero/1.0/",
    "取馆展五铢一枚，作为东汉币类背景。具体铸年未载。"),
  xin: scenes.xinHuoQuan,
  xinContinued: { ...scenes.xinHuoQuan, title: "东汉初沿用的货泉",
    note: "东汉初货泉仍与旧钱混合流通。",
    contextUrl: "https://collections.culture.tw/ncku_collectionsweb/Collection?GID=MYMGMNM4" },
  quadrigatus: { ...scenes.quadrigatus, path: local("coin-quadrigatus"), edit: "币面缩放并转 WebP" },
  republic: { ...scenes.denarius, path: local("coin-republic"), edit: "取正面特写并转 WebP" },
  sergianus: coin("sergianus", "塞尔吉亚努斯第纳尔", "公元前118—107年 · 发行断代", cng,
    collection + "A._Manlius_Q.f._Sergianus,_denarius,_118-107_BC,_RRC_309-1.jpg", "CC BY-SA 2.5", "licenses/by-sa/2.5/"),
  octavian: { ...scenes.octavian, path: local("coin-octavian"), edit: "取正面特写并转 WebP" },
  augustanEarly: coin("augustus-lyon", "奥古斯都里昂第纳尔", "约公元前2年—公元9年 · PAS 鉴定正文断代", "Frances McIntosh／" + pas,
    collection + "Augustus,_denarius,_7-6_BC._RIC_1_(2)_(Augustus),_207._(FindID_228153).jpg", "CC BY-SA 2.0", "licenses/by-sa/2.0/",
    "取 PAS 记录正文的断代，文件标题沿用早期命名。"),
  augustanLate: {
    path: "./media/civilizations/coin-augustus-catalog.svg",
    title: "奥古斯都塞斯特尔提乌斯",
    date: "公元9—14年 · 馆藏断代",
    credit: "阿什莫林博物馆藏品目录",
    kind: "馆藏文字卡",
    url: "https://hcr.ashmus.ox.ac.uk/coin/hcr21058",
    edit: "原创文字卡",
    fit: "contain"
  },
  augustusGold: coin("augustus-aureus", "奥古斯都时期金币", "公元13—14年 · 馆藏断代", "Friedenstein Stiftung Gotha",
    collection + "Römisches_Reich,_Augustus,_13-14_n._Chr._Inventarnummer_1._Co14675.jpg", "CC BY 4.0", "licenses/by/4.0/"),
  tiberius: coin("tiberius", "提比略第纳尔", "公元14—37年 · 发行断代", "Frank Basford／" + pas,
    collection + "Roman_Coin,_Denarius_of_Tiberius_(FindID_197173).jpg", "CC BY-SA 2.0", "licenses/by-sa/2.0/"),
  titus: coin("titus", "提图斯第纳尔", "公元79年 · 发行断代", "Anja Rohde／" + pas,
    collection + "Roman_coin;_denarius_of_Titus_(FindID_230903).jpg", "CC BY-SA 2.0", "licenses/by-sa/2.0/"),
  trajan: coin("trajan", "图拉真第纳尔", "公元103—111年 · 发行断代", "Rebecca Griffiths／York Museums Trust",
    collection + "Roman_Coin,_Denarius_of_Trajan_(FindID_963033).jpg", "CC BY 2.0", "licenses/by/2.0/"),
  commodus: coin("commodus", "康茂德第纳尔", "公元184年 · 发行断代", "Anja Rohde／Portable Antiquities Scheme",
    collection + "Roman_coin;_denarius_of_Commodus;_Aequitas_reverse_(FindID_248934).jpg", "CC BY-SA 4.0", "licenses/by-sa/4.0/"),
  paula: coin("paula", "尤利娅·保拉第纳尔", "公元220年 · 罗马铸币", cng,
    collection + "ELAGABALUS-RIC_IV_211-846652_IULIA_PAULA.jpg", "CC BY-SA 2.5", "licenses/by-sa/2.5/")
};

// Publish the two panels as a pair; former illustrations remain supplemental.
const coinAndMarketPairs = {
  b221: [cash.qin, cash.quadrigatus],
  b218: [cash.qin, cash.quadrigatus],
  b209: [cash.qin, cash.republic],
  b206: [cash.qinContinued, cash.republic],
  b202: [{ ...scenes.changan, title: "西汉长安市井", date: "西汉 · 市集街道生活背景",
    note: "借市井表现西汉生活，画面未指向前202年的具体街道或市集布局。" }, scenes.republicLife],
  b2c: [cash.westHan, cash.sergianus],
  b27: [cash.sanGuan, cash.octavian],
  b1: [cash.sanGuan, cash.augustanEarly],
  c1: [cash.sanGuan, cash.augustanEarly],
  c9: [cash.sanGuanEnd, cash.augustanLate],
  c14: [cash.xin, cash.augustusGold],
  c25: [cash.xinContinued, cash.tiberius],
  c79: [cash.eastHan, cash.titus],
  c105: [cash.eastHan, cash.trajan],
  c184: [cash.eastHan, cash.commodus],
  c220: [cash.eastHan, cash.paula]
};

const capitalPair = { theme: "城市全景", panels: [scenes.changanPanorama, scenes.romePanorama] };
const courtyardPair = { theme: "住宅院落", panels: [scenes.hanResidentialCourt, {
  ...scenes.augustanItaly, title: "奥古斯都时期的意大利住家庭院",
  contextUrl: "https://pompeiisites.org/en/pompeii-map/analysis/roman-housing/"
}] };
const scenePairs = {
  b27: capitalPair,
  b1: capitalPair,
  c1: courtyardPair,
  c9: courtyardPair,
  c25: { theme: "车马出行", panels: [scenes.hanRoad, scenes.romanRoad] },
  c79: { theme: "市集", panels: [scenes.luoyangMarket, scenes.pompeiiBefore] },
  c105: { theme: "车马出行", panels: [scenes.hanRoad, { ...scenes.romanRoad,
    note: "与公元25年档共用出行情境。大都会艺术博物馆将其馆藏货车模型与2世纪初图拉真纪功柱的运输题材作比较。画面车夫、车辆与村路均为时期想象。"
  }] },
  c184: { theme: "公共城门", panels: [scenes.hanGate, scenes.portaNigra] },
  c220: { theme: "生活织物", panels: [scenes.hanSilk, scenes.romanEgyptTextile] }
};

export const themeFor = stop => scenePairs[stop]?.theme || (stop === "b202" ? "市集" : "钱币");

const schematicPaths = {
  "../assets/relics/photos/terracotta-warrior.jpg": "../assets/relics/terracotta-warrior.svg",
  "./media/civilizations/coin-republic.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/denarius.webp": "./media/civilizations/schematic/denarius.svg",
  "../assets/life/details/web/han-house.webp": "../assets/icons/gate.svg",
  "../assets/scenes/render/han-life.webp": "../assets/scenes/han.svg",
  "../assets/scenes/render/han.webp": "../assets/scenes/han.svg",
  "../assets/life/details/web/han-market.webp": "./media/civilizations/schematic/cash.svg",
  "./media/civilizations/coin-sergianus.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/coin-san-guan.webp": "./media/civilizations/schematic/cash.svg",
  "./media/civilizations/octavian.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/coin-octavian.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/augustan-villa.webp": "./media/civilizations/schematic/architecture.svg",
  "./media/civilizations/coin-augustus-lyon.webp": "./media/civilizations/schematic/denarius.svg",
  "../assets/life/details/web/han-travel.webp": "../assets/icons/wheel.svg",
  "../assets/life/details/web/han-transport.webp": "../assets/icons/wheel.svg",
  "./media/civilizations/coin-tiberius.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/coin-east-han.webp": "./media/civilizations/schematic/cash.svg",
  "./media/civilizations/pompeii-forum.webp": "./media/civilizations/schematic/architecture.svg",
  "./media/civilizations/coin-titus.webp": "./media/civilizations/schematic/denarius.svg",
  "../assets/life/details/web/han-work.webp": "./media/civilizations/schematic/textile.svg",
  "./media/civilizations/colosseum.webp": "./media/civilizations/schematic/architecture.svg",
  "./media/civilizations/coin-trajan.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/porta-nigra.webp": "./media/civilizations/schematic/architecture.svg",
  "./media/civilizations/coin-commodus.webp": "./media/civilizations/schematic/denarius.svg",
  "./media/civilizations/han-woven-silk.webp": "./media/civilizations/schematic/textile.svg",
  "./media/civilizations/roman-egypt-wool-linen.webp": "./media/civilizations/schematic/pile-textile.svg",
  "./media/civilizations/coin-paula.webp": "./media/civilizations/schematic/denarius.svg"
};

function publicScene(scene) {
  const path = schematicPaths[scene?.path];
  if (!path) return scene;
  return {
    path, title: scene.title, date: scene.date,
    kind: "馆方原创示意", credit: "中国历史时空博物馆",
    reference: scene.contextUrl || scene.url,
    note: "示意图用于理解器型、结构或主题。原始资料可从展签打开。",
    fit: "contain"
  };
}

export function sceneFor(stop, lane) {
  const pair = scenePairs[stop]?.panels || coinAndMarketPairs[stop];
  return publicScene(pair?.[lane === "cn" ? 0 : 1]);
}

export function previousScenesFor(stop, lane) {
  const primary = sceneFor(stop, lane);
  const historical = originalSceneFor(stop, lane);
  const illustrated = lane === "world" ? rightIllustrations[stop] : null;
  const previousPair = coinAndMarketPairs[stop]?.[lane === "cn" ? 0 : 1];
  const transportObject = stop === "c105" && lane === "cn" ? scenes.hanCart : null;
  const houseModel = (stop === "c1" || stop === "c9") && lane === "cn" ? scenes.hanHouse : null;
  const prior = [...new Map([illustrated, historical, previousPair, transportObject, houseModel]
    .filter(scene => scene && scene.path !== primary?.path).map(scene => [scene.path, scene])).values()];
  if (lane === "cn" && stop === "b2c") prior.push({
    path: life + "han-market.webp", title: "西汉五铢原馆展全图", date: cash.westHan.date, credit: cash.westHan.credit,
    url: cash.westHan.url, license: cash.westHan.license, licenseUrl: cash.westHan.licenseUrl
  });
  return prior.map(publicScene).filter(scene => scene.path !== primary?.path);
}
