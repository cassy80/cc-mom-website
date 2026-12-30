import { newScene } from "./civilization-nara-life.js";

const media = "./media/civilizations/nara/";

const sources = {
  comparison: {
    title: "奈良文化财研究所《平城京与唐长安城》",
    locator: "都城中轴、街坊、宫殿位置、城墙与尺度比较",
    url: "https://www.nabunken.go.jp/nabunkenblog/2014/11/tanken69.html"
  },
  changan: {
    title: "《西安市志》第二卷 · 唐长安城",
    locator: "隋大兴城沿革、外郭城、皇城与宫城格局",
    url: "https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xas_16198/201405/P020240923626369225675.pdf#page=84"
  },
  heijo: {
    title: "奈良文化财研究所 · 都城发掘调查部",
    locator: "平城京迁都、宫城、棋盘街区与向东伸出的外京",
    url: "https://www.nabunken.go.jp/org/tojo/"
  },
  naraPeriod: {
    title: "奈良国立博物馆 · 正仓院展术语",
    locator: "奈良时代的通行分期为710—794年",
    url: "https://shosointen-glossary.narahaku.go.jp/narajidai/"
  },
  smallPagoda: {
    title: "西安博物院《小雁塔概述》",
    locator: "景龙年间（707—710）、明代震损、1965年加固与原有十五级",
    url: "https://www.xabwy.com/show.html?id=46"
  },
  eastPagoda: {
    title: "奈良药师寺 · 国宝东塔",
    locator: "三层木塔与六重檐、2009—2021年全面解体修理",
    url: "https://yakushiji.or.jp/guide/garan_toto.html"
  },
  pagodaDate: {
    title: "日本文化厅 · 文化审议会答申",
    locator: "据文献推定东塔建于730年，修理拆下的古材中有奈良时期构件",
    url: "https://www.bunka.go.jp/seisaku/bunkazai/shokai/yukei_kenzobutsu/pdf/93778601_01.pdf#page=6"
  },
  port: {
    title: "张家港市文体广电和旅游局 · 东渡苑",
    locator: "黄泗浦为753年第六次东渡启航处",
    url: "https://www.zjg.gov.cn/zjg/aboutajjq/202308/a21a8aa7f0a2439dab631c6d04eaa6a0.shtml"
  },
  portArchaeology: {
    title: "张家港市人民政府《古黄泗浦遗址》",
    locator: "唐宋港口遗址考古与近现代纪念设施",
    url: "https://www.zjg.gov.cn/zjg/aboutgwhyz/201709/d6e506082e9941a5a312690c72ba81a5.shtml"
  },
  landing: {
    title: "日本国土交通省九州地方整备局 · 佛教戒律的传入",
    locator: "第六次航行抵薩摩坊津秋目，资料记作753年",
    url: "https://www.qsr.mlit.go.jp/suishin/story2019/english/04_2.html"
  },
  voyage: {
    title: "与论町教育委员会 · 埋藏文化财调查报告（二）",
    locator: "引《唐大和上东征传》及《续日本纪》，逐段考证黄泗浦、秋妻屋浦及754年入都",
    url: "https://sitereports.nabunken.go.jp/files/attach/58/58663/139047_1_%E4%B8%8E%E8%AB%96%E5%9F%8E%E8%B7%A1.pdf#page=137"
  },
  naraMuseum: {
    title: "奈良国立博物馆《国宝 鉴真和上展》",
    locator: "天平胜宝五年渡日，六年（754）进入平城京",
    url: "https://www.narahaku.go.jp/exhibition/special/200904_ganjin/"
  },
  toshodaiji: {
    title: "唐招提寺 · 寺院沿革",
    locator: "754年抵奈良，759年获赐宅地并开创唐招提寺",
    url: "https://toshodaiji.jp/s/about-eng.html"
  }
};

function plan(file, title, note, ref) {
  return {
    path: media + file + ".webp", title, note, fit: "contain",
    date: "现代绘制 · 约公元710年都城格局", kind: "考古资料示意图",
    credit: "本展绘制", edit: "本地 WebP 展图", contextUrl: sources[ref].url
  };
}

function capital(id, title, note, ref, planScene) {
  return {
    ...newScene(id, title, "约公元710年 · 都城格局", note, sources[ref].url),
    plan: planScene
  };
}

function photo(file, title, date, note, author, original, ref) {
  return {
    path: media + file + ".webp", title, date, note, kind: "现存古建实拍", fit: "contain",
    credit: author + " / Wikimedia Commons", url: "https://commons.wikimedia.org/wiki/File:" + original,
    license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    edit: "等比缩放并转 WebP", contextUrl: sources[ref].url
  };
}

function voyageCard(file, title, note, ref) {
  return {
    path: media + file + ".svg", title, note, fit: "contain",
    date: "公元753—754年纪事", kind: "纪事顺序示意",
    credit: "中国历史时空博物馆", edit: "原创文字卡", contextUrl: sources[ref].url
  };
}

export const naraRoute = {
  id: "tang-nara",
  title: "唐代长安 × 奈良时代日本",
  sources,
  stops: [
    {
      id: "c710", short: "710年", label: "公元710年", theme: "都城布局",
      comparison: "平城京规划受唐长安影响。两都都有北部宫区、中轴与棋盘街坊。平城京主体约为长安一半宽，东伸外京，也没有长安式的环城城墙。",
      cn: {
        region: "唐 · 长安", title: "唐长安城",
        scene: capital("capital-tang", "唐长安城 · 斜俯瞰全景",
          "从城南朝北看。可据朱雀大街、棋盘街坊与外郭城墙读图，建筑外形、城门细节与密度为示意。查看同尺度平面图可比较两都的实际尺度。", "changan",
          plan("changan-plan", "唐长安城 · 都城总平面", "取北向俯视，与右图同尺度。突出太极宫、皇城与朱雀大街。街坊线条为概示。", "changan")),
        records: [["沿用隋大兴城，发展为唐都长安", "公元710年前后的都城格局 · 时期背景"]],
        refs: ["changan", "comparison"]
      },
      world: {
        region: "日本 · 平城京", title: "平城京迁都",
        scene: capital("capital-heijo", "平城京 · 斜俯瞰全景",
          "从京域南部向北看，朱雀大路通向平城宫。街区在迁都后继续营建，房屋形式与分布为示意，画面尺度请以同尺度平面图校对。", "heijo",
          plan("heijo-plan", "平城京 · 都城总平面", "北端宫区接朱雀大路，东侧为外京。虚线表示京域概略边缘。城区在迁都后继续营建。", "heijo")),
        records: [["由藤原京迁都平城京", "公元710年 · 和铜三年"]],
        refs: ["heijo", "comparison", "naraPeriod"]
      }
    },
    {
      id: "c730", short: "730年", label: "公元730年", theme: "寺院佛塔",
      comparison: "观察两座佛塔的全身轮廓。小雁塔是密檐砖塔，药师寺东塔是带裳阶的三层木塔。照片保留各自现状，塔高请勿直接按画面对比。",
      cn: {
        region: "唐 · 长安", title: "荐福寺小雁塔",
        scene: photo("small-wild-goose", "小雁塔 · 现存塔身", "摄于2016年4月22日 · 西安",
          "景龙年间始建，初有十五级。明代地震损毁塔刹及顶上两级，现存塔身于1965年加固。",
          "KQuhen", "Xian_Small_Wild_Goose_Pagoda_01.jpg", "smallPagoda"),
        records: [["荐福寺塔始建于景龙年间", "公元707—710年 · 730年档的同类建筑背景"]],
        refs: ["smallPagoda"]
      },
      world: {
        region: "日本 · 奈良", title: "药师寺东塔",
        scene: photo("yakushiji-east", "药师寺东塔 · 现存塔身", "摄于2024年10月15日 · 奈良",
          "三层各加一重裳阶（小檐），从外面可见六重檐。保存奈良时代遗构，2009—2021年全面解体修理。",
          "Tokumeigakarinoaoshima", "Yakushiji_Temple_East-Pagoda.jpg", "eastPagoda"),
        records: [["据文献推定药师寺东塔建成", "公元730年 · 天平二年"]],
        refs: ["pagodaDate", "eastPagoda"]
      }
    },
    {
      id: "c753", short: "753—754年", label: "公元753—754年", theme: "遣唐使与鉴真东渡",
      comparison: "同一片东海，分别看启航与抵达。鉴真搭乘遣唐使归国船，从长江下游启航，经海路抵萨摩，次年进入平城京。",
      cn: {
        region: "唐 · 长江下游", title: "从黄泗浦启航",
        scene: voyageCard("voyage-departure", "东渡节点 · 唐侧启航", "以纪事顺序展示鉴真在扬州活动与从黄泗浦（今江苏张家港一带）启航。", "voyage"),
        records: [
          ["鉴真第六次东渡，由黄泗浦启航", "公元753年 · 随遣唐使归国船"],
          ["应日本僧人邀请传授戒律", "启航前 · 鉴真长期活动于扬州"]
        ],
        refs: ["port", "portArchaeology", "voyage", "toshodaiji"]
      },
      world: {
        region: "日本 · 萨摩至奈良", title: "由秋目抵达平城京",
        scene: voyageCard("voyage-arrival", "东渡节点 · 日本侧抵达", "以纪事顺序展示鉴真抵达萨摩秋目、次年进入平城京。", "landing"),
        records: [
          ["抵萨摩秋妻屋浦（今鹿儿岛县坊津秋目）", "天平胜宝五年岁末 · 日方资料通常记作753年"],
          ["进入平城京，在东大寺设戒坛", "公元754年 · 天平胜宝六年"],
          ["在平城京开创唐招提寺", "公元759年 · 寺院沿革"]
        ],
        refs: ["landing", "voyage", "naraMuseum", "toshodaiji"]
      }
    }
  ]
};
