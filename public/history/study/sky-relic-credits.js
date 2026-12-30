import { btn, h, link, p } from "./ui.js";

const cc0 = "https://creativecommons.org/publicdomain/zero/1.0/";
const todd = "Gary Lee Todd, Ph.D.";
const commons = file => "https://commons.wikimedia.org/wiki/File:" + file;
const met = (id, number) => ({
  owner: "纽约大都会艺术博物馆 · " + number,
  author: "The Metropolitan Museum of Art · Open Access", license: "CC0 1.0", terms: cc0,
  photo: "https://www.metmuseum.org/art/collection/search/" + id
});
const credits = {
  "pre-qin": {
    owner: "中国国家博物馆", author: "Mlogic（Yan Li）",
    license: "CC BY-SA 3.0", terms: "https://creativecommons.org/licenses/by-sa/3.0/",
    photo: commons("HouMuWuDingFullView.jpg"),
    record: "https://www.chnmuseum.cn/zp/zpml/kgfjp/202008/t20200824_247255.shtml"
  },
  qin: {
    owner: "秦始皇帝陵博物院展出", author: todd, license: "CC0 1.0", terms: cc0,
    photo: commons("Qin_Terracotta_Kneeling_Archer.jpg"),
    record: "https://www.bmy.com.cn/impor_collections/438.html"
  },
  han: met(62843, "16.149.2"),
  "wei-jin": met(44796, "25.228"),
  "sui-tang": {
    owner: "中国国家博物馆", author: todd, license: "CC0 1.0", terms: cc0,
    photo: commons("Tang_Sancai_Porcelain_with_Musicians_on_a_Camel.jpg"),
    record: "https://www.chnmuseum.cn/zx/gbxw/202605/t20260525_279062.shtml"
  },
  "five-dynasties": met(42434, "1979.502"),
  song: {
    owner: "故宫博物院", author: "Siyuwj", license: "CC BY-SA 4.0", terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    photo: commons("Light-sky-blue_Glazed_Zun_Container_with_Bowstring_Patterns,_Ru_Ware,_2017-05-21.jpg"),
    record: "https://www.dpm.org.cn/collection/ceramic/226752.html"
  },
  yuan: met(50655, "1985.334.2"),
  ming: met(42505, "1991.253.37"),
  qing: {
    owner: "辽宁省博物馆展出", author: todd, license: "CC0 1.0", terms: cc0,
    photo: commons("Qing_Jade_Dragon_01.jpg")
  }
};

export function buildRelicSources(periods, names) {
  const title = h("h2", { id: "sky-relic-sources-title" }, "文物图标与来源");
  const entries = periods.filter(period => credits[period.id]).map(period => {
    const { name, age } = names[period.id];
    const relic = credits[period.id];
    return h("li", {},
      h("h3", {}, period.name + " · " + name),
      p(age + " · " + relic.owner),
      p(["图像署名 " + relic.author + " · ", link(relic.license, relic.terms, "period-source")]),
      p([link(relic.record ? "原图与署名" : "原图与馆藏资料", relic.photo, "period-source"),
        relic.record && [" · ", link("馆藏记录", relic.record, "period-source")]]));
  });
  const dialog = h("dialog", { class: "sky-relic-sources", "aria-labelledby": title.id },
    h("header", {}, title, btn("关闭", () => dialog.close(), { autofocus: true })),
    p("每枚图标采用一件代表文物。图标由实物照片去底、裁切、缩放和转换为透明 WebP，衍生切图按各自原许可使用。"),
    h("ul", {}, entries));
  return dialog;
}
