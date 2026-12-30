const sources = {
  tangMarket: ["中国社科院考古研究所 · 唐两市考古", "长安两市位置、道路及工商遗迹",
    "https://www.cass.cn/xueshuchengguo/wenzhexuebulishixuebu/201701/t20170106_3372549.shtml"],
  naraMarket: ["奈良文化财研究所 · 平城京西市调查", "东、西两市为官设市场，文献与考古资料分开",
    "https://repository.nabunken.go.jp/dspace/bitstream/11177/5873/1/BA76321967_001_006.pdf#page=1"],
  naraPottery: ["奈良文化财研究所 · 土器的产地与平城京", "须惠器与土师器的生产、流通",
    "https://www.nabunken.go.jp/nabunkenblog/2015/01/tanken78.html"],
  tangMeal: ["中国国家博物馆 · 隋唐五代社会生活", "饼、饭、粥、糕与烹调方式，范围跨隋唐五代",
    "https://m.chnmuseum.cn/portals/0/web/zt/gudai/detail6.html"],
  naraMeal: ["奈良文化财研究所 · 平城京的饮食生活", "木简和写经所文书所见米、粥与调味材料",
    "https://repository.nabunken.go.jp/dspace/bitstream/11177/7937/1/BC02868815_020_023.pdf#page=1"],
  naraVessels: ["奈良市埋藏文化财调查中心 · 发掘平城京", "平城京出土的陶木餐具、储藏器与厨房用具",
    "https://sitereports.nabunken.go.jp/files/attach/22/22546/16588_1_%E5%B9%B3%E5%9F%8E%E4%BA%AC%E3%82%92%E6%8E%98%E3%82%8B.pdf#page=11"],
  tangDress: ["大都会艺术博物馆 · 彩绘侍女木俑", "七世纪末至八世纪初，高腰裙与短上衣的形象资料",
    "https://www.metmuseum.org/art/collection/search/39770"],
  naraDress: ["奈良国立博物馆 · 正仓院展用语「裳」", "馆方解释奈良时代下装，并指向正仓院存世服饰",
    "https://shosointen-glossary.narahaku.go.jp/mo/"],
  naraTextile: ["奈良国立博物馆 · 第63回正仓院展目录", "绞染布袍、红花染麻布、锦与絁等实物",
    "https://www.narahaku.go.jp/exhibition/2011toku/shosoin/2011shosoin_list.pdf#page=1"],
  tangHouse: ["全国哲学社会科学工作办公室 · 唐代住居与文学", "唐长安里坊、街道与坊内住宅空间",
    "https://www.nopss.gov.cn/n1/2022/0825/c441752-32511432.html"],
  naraHouse: ["奈良文化财研究所 · 平城京七条町遗址", "调查记录的掘立柱建筑、围栅与水井遗迹",
    "https://heritagemap.nabunken.go.jp/statistic/128641-%E5%B9%B3%E5%9F%8E%E4%BA%AC.html"],
  tangTextile: ["大都会艺术博物馆图录 · When Silk Was Gold", "绫的组织及唐代断代说明",
    "https://resources.metmuseum.org/resources/metpublications/pdf/When_Silk_Was_Gold_Central_Asian_and_Chinese_Textiles.pdf#page=59"],
  shosoin: ["日本宫内厅正仓院 · 宝物概述", "奈良时代染织品的材料、工艺与多地来源",
    "https://shosoin.kunaicho.go.jp/about/treasure/"]
};

export function newScene(id, title, date, note, contextUrl) {
  return {
    path: "./media/civilizations/nara/scenes/" + id + ".webp",
    title, date, note, contextUrl, kind: "AI 场景示意",
    credit: "本展原生图像工具生成", edit: "等比缩放并转 WebP"
  };
}

function side(id, date, region, title, note, refs) {
  return { region, title, refs, scene: newScene(id, title, date, note, sources[refs[0]][2]) };
}

function pair(id, theme, comparison, tang, japan) {
  return {
    id, theme, comparison,
    cn: side(id + "-tang", "八世纪 · 唐代", "唐 · 长安生活", ...tang),
    world: side(id + "-nara", "八世纪 · 日本奈良时代", "日本 · 奈良时代生活", ...japan)
  };
}

export const naraLife = {
  sources: Object.fromEntries(Object.entries(sources).map(([id, [title, locator, url]]) => [id, { title, locator, url }])),
  themes: [
    pair("market", "市集", "同样是都城里的官设市场。对看长安两市的工商活动与平城京的陶器流通。",
      ["长安市集", "两市考古为商业区提供依据。摊铺布置、人物和货物组合为表现市集活动而设。", ["tangMarket"]],
      ["平城京市集", "东、西市的制度有史料依据。灰色须惠器、红褐色土师器取材于都城用器和流通研究。", ["naraMarket", "naraPottery"]]),
    pair("meal", "家庭饮食", "对看谷物、食器与备餐。两桌都是依时代材料组合的家常一餐。",
      ["长安家常一餐", "以文献所见面食、粥和陶制食器为线索。具体菜品、器物配置和同桌方式为场景推想。", ["tangMeal"]],
      ["平城京家常一餐", "米饭和粥有木简、文书依据。陶器与木器参考出土材料，具体餐单为示意。", ["naraMeal", "naraVessels"]]),
    pair("dress", "衣着", "从上衣、下装、系束和面料对读两地衣着。实物与俑像只能支持部分细节。",
      ["唐代女子衣着", "短上衣和高腰长裙参考七世纪末至八世纪初俑像。墓俑反映的时尚有身份与地域背景。", ["tangDress"]],
      ["奈良时代女子衣着", "结合奈良时代「裳」与正仓院存衣理解上下装。衣领、发式、用色与穿搭为画面推想。", ["naraDress", "naraTextile"]]),
    pair("court", "住宅院落", "从院内看低层住宅与围合方式。建材和布局会随住户条件及地段变化。",
      ["长安坊内院落", "坊内住宅与街道关系参考长安里坊研究。院门、墙体、民居外观为概示。", ["tangHouse", "tangMarket"]],
      ["平城京住宅院落", "七条町考古有掘立柱建筑、围栅及井。画面归纳类型，构件和屋顶样式为概示。", ["naraHouse"]]),
    pair("textile", "纺织手作", "同看手边的线与织物。镜头聚焦理线，织物组织和产地须看实物说明。",
      ["唐地丝线与织物", "以唐代绫等织物为材料线索，展示理线与卷线。手势和工具组合为场景推想。", ["tangTextile"]],
      ["奈良时代丝麻整理", "正仓院藏品可见麻布与丝织物。藏品有不同来源，画面只表现处理线材的动作与质地。", ["naraTextile", "shosoin"]])
  ]
};
